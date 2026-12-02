import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../config/firebase.js";
import { generateOrderReference } from "../utils/formatters.js";
import { createNotification, logActivity } from "./activityService.js";

/**
 * Persists a customer order to Firestore BEFORE opening WhatsApp.
 * Also creates an initial customer record (when new) and notifies staff.
 */
export async function submitCustomerOrder({
  cartItems,
  customerDetails,
  subtotal,
  discountAmount = 0,
  promoCode = "",
  deliveryFee,
  total,
  currency,
  orderPrefix = "IC",
}) {
  const orderReference = generateOrderReference(orderPrefix);
  const orderId = orderReference;

  // Preserve immutable price & product snapshots at order time
  const itemSnapshots = cartItems.slice(0, 50).map((ci) => ({
    productId: String(ci.item?.id || "custom").slice(0, 128),
    name: String(ci.item?.name || ci.name || "Custom Cake").slice(0, 160),
    description: String(
      ci.item?.shortDescription || ci.item?.description || ""
    ).slice(0, 350),
    image: String(ci.item?.primaryImage || ci.item?.image || "").slice(0, 600),
    quantity: Math.max(1, Number(ci.quantity || 1)),
    unitPrice: Number(ci.unitPrice || 0),
    lineTotal:
      Number(ci.unitPrice || 0) * Math.max(1, Number(ci.quantity || 1)),
    selectedSize: ci.selectedSize || "",
    sizeOptionId: ci.sizeOptionId || "",
    sizeDetails: ci.sizeOption
      ? {
          size: String(ci.sizeOption.size || "").slice(0, 120),
          tiers: String(ci.sizeOption.tiers || "").slice(0, 40),
          servingSize: String(ci.sizeOption.servingSize || "").slice(0, 100),
        }
      : null,
    selectedFlavor: ci.selectedFlavor || "",
    customMessage: ci.customMessage || "",
    customDetails: ci.customDetails || null,
  }));

  const orderPayload = {
    orderReference,
    customerName: String(customerDetails.customerName || "")
      .trim()
      .slice(0, 140),
    customerPhone: String(customerDetails.customerPhone || "")
      .trim()
      .slice(0, 40),
    whatsappNumber: String(
      customerDetails.whatsappNumber || customerDetails.customerPhone || ""
    )
      .trim()
      .slice(0, 40),
    customerEmail: String(customerDetails.customerEmail || "")
      .trim()
      .slice(0, 160),
    items: itemSnapshots,
    subtotal: Number(subtotal || 0),
    discountAmount: Number(discountAmount || 0),
    promoCode: String(promoCode || "")
      .trim()
      .toUpperCase()
      .slice(0, 40),
    deliveryFee: Number(deliveryFee || 0),
    total: Number(total || 0),
    currency,
    deliveryType:
      customerDetails.deliveryType === "pickup" ? "pickup" : "delivery",
    deliveryArea: String(customerDetails.deliveryArea || "").slice(0, 140),
    deliveryAddress: String(customerDetails.deliveryAddress || "").slice(
      0,
      400
    ),
    eventDate: String(customerDetails.eventDate || "").slice(0, 40),
    eventTimeSlot: String(customerDetails.eventTimeSlot || "").slice(0, 80),
    specialNotes: String(customerDetails.specialNotes || "").slice(0, 1000),
    status: "New Order",
    whatsappHandoffStatus: "Awaiting Customer Send",
    internalNotes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "orders", orderId), orderPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }

  // Create customer CRM entry if not already created (non-blocking if phone already exists)
  const cleanPhoneId = String(customerDetails.customerPhone || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 40);
  if (cleanPhoneId.length >= 4) {
    try {
      await setDoc(doc(db, "customers", cleanPhoneId), {
        name: orderPayload.customerName,
        phone: orderPayload.customerPhone,
        whatsappNumber: orderPayload.whatsappNumber,
        email: orderPayload.customerEmail,
        lastDeliveryArea: orderPayload.deliveryArea,
        lastDeliveryAddress: orderPayload.deliveryAddress,
        totalOrders: 1,
        lastOrderRef: orderReference,
        notes: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Returning customer doc already exists (update restricted to staff CRM) — safe to skip
    }
  }

  // Create admin notification for the new order
  try {
    await createNotification({
      type: "new_order",
      title: `New Order ${orderReference}`,
      message: `${orderPayload.customerName} placed an order (${
        itemSnapshots.length
      } item${
        itemSnapshots.length > 1 ? "s" : ""
      }) — ${currency} ${orderPayload.total.toLocaleString()}`,
      referenceId: orderReference,
    });
  } catch {
    // Do not block customer checkout if notification fails
  }

  return { id: orderId, ...orderPayload };
}

/**
 * Validates a promotional discount code from Firestore `promotions/{CODE}`.
 */
export async function validatePromoCode(rawCode, subtotal, currency = "NGN") {
  const code = String(rawCode || "")
    .trim()
    .toUpperCase();
  if (!code) return { valid: false, message: "Enter a promo code." };

  try {
    const snap = await getDoc(doc(db, "promotions", code));
    if (!snap.exists()) {
      return { valid: false, message: "Promo code not found." };
    }
    const promo = snap.data();
    if (!promo.isActive) {
      return {
        valid: false,
        message: "This promo code is currently inactive.",
      };
    }
    const today = new Date().toISOString().split("T")[0];
    if (promo.startDate && today < promo.startDate) {
      return { valid: false, message: `Promo starts on ${promo.startDate}.` };
    }
    if (promo.endDate && today > promo.endDate) {
      return { valid: false, message: "This promo code has expired." };
    }
    if (
      promo.usageLimit > 0 &&
      Number(promo.usageCount || 0) >= Number(promo.usageLimit)
    ) {
      return {
        valid: false,
        message: "This promo code has reached its usage limit.",
      };
    }

    const minOrder =
      currency === "GBP"
        ? Number(promo.minOrderGBP || 0)
        : currency === "USD"
        ? Number(promo.minOrderUSD || 0)
        : Number(promo.minOrderNGN || 0);

    if (minOrder > 0 && subtotal < minOrder) {
      return {
        valid: false,
        message: `Minimum order of ${currency} ${minOrder.toLocaleString()} required.`,
      };
    }

    let discountAmount = 0;
    if (promo.discountType === "percentage") {
      discountAmount = Math.round((subtotal * Number(promo.value || 0)) / 100);
    } else {
      discountAmount = Math.min(subtotal, Number(promo.value || 0));
    }

    return {
      valid: true,
      promo: { id: snap.id, ...promo },
      discountAmount,
      message: `${promo.code} applied!`,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `promotions/${code}`);
    return { valid: false, message: "Unable to verify promo code." };
  }
}

export async function fetchOrders() {
  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "orders");
    return [];
  }
}

export async function updateOrderStatus(
  orderId,
  status,
  internalNotes = undefined,
  whatsappHandoffStatus = undefined
) {
  const path = `orders/${orderId}`;
  const updates = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (internalNotes !== undefined) {
    updates.internalNotes = String(internalNotes).slice(0, 2000);
  }
  if (whatsappHandoffStatus !== undefined) {
    updates.whatsappHandoffStatus = String(whatsappHandoffStatus).slice(0, 60);
  }

  try {
    await updateDoc(doc(db, "orders", orderId), updates);
    await logActivity({
      action: `Updated order status to ${status}`,
      entityType: "order",
      entityId: orderId,
      details: internalNotes ? `Notes updated` : "",
    });
    await createNotification({
      type: "order_updated",
      title: `Order ${orderId} Updated`,
      message: `Status changed to "${status}".`,
      referenceId: orderId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId) {
  try {
    await deleteDoc(doc(db, "orders", orderId));
    await logActivity({
      action: "Deleted order",
      entityType: "order",
      entityId: orderId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}

export async function fetchCustomers() {
  try {
    const snap = await getDocs(collection(db, "customers"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "customers");
    return [];
  }
}

export async function saveCustomerNotes(customerId, customerPayload) {
  const path = `customers/${customerId}`;
  try {
    await setDoc(
      doc(db, "customers", customerId),
      {
        ...customerPayload,
        updatedAt: serverTimestamp(),
        createdAt: customerPayload.createdAt || serverTimestamp(),
      },
      { merge: true }
    );
    await logActivity({
      action: "Updated customer record",
      entityType: "customer",
      entityId: customerId,
      details: customerPayload.name || "",
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
