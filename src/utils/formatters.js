import {
  DEFAULT_STORE_CONFIG,
  getFullStoreTitle,
} from "../config/storeConfig.js";

/**
 * Formats a numeric price using configured currency symbols and locale rules.
 */
export function formatPrice(
  amount,
  currency = "NGN",
  storeConfig = DEFAULT_STORE_CONFIG
) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const currencyMeta =
    storeConfig?.currencies?.[currency] ||
    DEFAULT_STORE_CONFIG.currencies[currency];
  const symbol =
    currencyMeta?.symbol ||
    (currency === "GBP" ? "£" : currency === "USD" ? "$" : "₦");

  if (currency === "NGN") {
    return `${symbol}${Math.round(safeAmount).toLocaleString("en-NG")}`;
  }
  return `${symbol}${safeAmount.toLocaleString("en-US", {
    minimumFractionDigits: safeAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Resolves the effective unit price of a product in the selected currency,
 * respecting explicit currency prices, discounted prices, or configured rates.
 */
export function getItemPrice(
  item,
  currency = "NGN",
  storeConfig = DEFAULT_STORE_CONFIG,
  includeDiscount = true
) {
  if (!item) return 0;
  const rate =
    storeConfig?.currencies?.[currency]?.rateFromNGN ??
    DEFAULT_STORE_CONFIG.currencies[currency]?.rateFromNGN ??
    1;

  let regular = 0;
  let discounted = 0;

  if (currency === "NGN") {
    regular = Number(item.priceNGN || 0);
    discounted = Number(item.discountPriceNGN || 0);
  } else if (currency === "GBP") {
    regular =
      Number(item.priceGBP || 0) > 0
        ? Number(item.priceGBP)
        : Math.round(Number(item.priceNGN || 0) * rate * 100) / 100;
    discounted =
      Number(item.discountPriceGBP || 0) > 0
        ? Number(item.discountPriceGBP)
        : Number(item.discountPriceNGN || 0) > 0
        ? Math.round(Number(item.discountPriceNGN) * rate * 100) / 100
        : 0;
  } else {
    regular =
      Number(item.priceUSD || 0) > 0
        ? Number(item.priceUSD)
        : Math.round(Number(item.priceNGN || 0) * rate * 100) / 100;
    discounted =
      Number(item.discountPriceUSD || 0) > 0
        ? Number(item.discountPriceUSD)
        : Number(item.discountPriceNGN || 0) > 0
        ? Math.round(Number(item.discountPriceNGN) * rate * 100) / 100
        : 0;
  }

  if (includeDiscount && discounted > 0 && discounted < regular) {
    return discounted;
  }
  return regular;
}

/**
 * Returns the original (pre-discount) price if a valid discount is active.
 */
export function getOriginalItemPrice(
  item,
  currency = "NGN",
  storeConfig = DEFAULT_STORE_CONFIG
) {
  const effective = getItemPrice(item, currency, storeConfig, true);
  const regular = getItemPrice(item, currency, storeConfig, false);
  return effective < regular ? regular : null;
}

/**
 * Returns the lowest configured active size price for storefront cards.
 * Products without configured size options use their normal product price.
 */
export function getProductStartingPrice(
  item,
  currency = "NGN",
  storeConfig = DEFAULT_STORE_CONFIG,
  includeDiscount = true
) {
  const options = Array.isArray(item?.sizeOptions)
    ? item.sizeOptions.filter((option) => option && option.enabled !== false)
    : [];

  if (options.length === 0)
    return getItemPrice(item, currency, storeConfig, includeDiscount);

  const prices = options
    .map((option) =>
      getItemPrice(option, currency, storeConfig, includeDiscount)
    )
    .filter((price) => Number.isFinite(price) && price > 0);

  return prices.length ? Math.min(...prices) : 0;
}

/**
 * Generates a unique human-readable order reference e.g. IC-261128-4829.
 */
export function generateOrderReference(prefix = "IC") {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${(prefix || "IC").toUpperCase()}-${y}${m}${d}-${rand}`;
}

/**
 * Builds a structured WhatsApp receipt message including the persisted order reference.
 */
export function generateWhatsAppOrderMessage({
  orderReference,
  cartItems,
  customerDetails,
  subtotal,
  discountAmount = 0,
  promoCode = "",
  deliveryFee,
  totalAmount,
  currency,
  storeConfig = DEFAULT_STORE_CONFIG,
}) {
  const brandTitle = getFullStoreTitle(storeConfig);
  const lines = [
    `*NEW ORDER — ${brandTitle}*`,
    orderReference ? `*Order Ref:* ${orderReference}` : null,
    `--------------------------------`,
    `*Customer:* ${customerDetails.customerName || "Not provided"}`,
    `*Phone / WhatsApp:* ${customerDetails.customerPhone || "Not provided"}`,
    customerDetails.customerEmail
      ? `*Email:* ${customerDetails.customerEmail}`
      : null,
    `*Fulfillment:* ${
      customerDetails.deliveryType === "pickup"
        ? "Studio Pickup"
        : "Doorstep Delivery"
    }`,
    customerDetails.deliveryType === "delivery" && customerDetails.deliveryArea
      ? `*Delivery Zone:* ${customerDetails.deliveryArea}`
      : null,
    customerDetails.deliveryType === "delivery" &&
    customerDetails.deliveryAddress
      ? `*Delivery Address:* ${customerDetails.deliveryAddress}`
      : null,
    customerDetails.eventDate
      ? `*Needed Date:* ${customerDetails.eventDate}`
      : null,
    customerDetails.eventTimeSlot
      ? `*Time Slot:* ${customerDetails.eventTimeSlot}`
      : null,
    customerDetails.specialNotes
      ? `*Special Notes:* ${customerDetails.specialNotes}`
      : null,
    `--------------------------------`,
    `*ITEMS ORDERED:*`,
  ].filter(Boolean);

  cartItems.forEach((ci, idx) => {
    const itemName = ci.item?.name || ci.name || "Custom Cake";
    const lineTotal = formatPrice(
      ci.unitPrice * ci.quantity,
      currency,
      storeConfig
    );
    lines.push(`${idx + 1}. ${itemName} x${ci.quantity} — ${lineTotal}`);
    if (ci.selectedSize) lines.push(`   • Size: ${ci.selectedSize}`);
    if (ci.selectedFlavor) lines.push(`   • Flavor: ${ci.selectedFlavor}`);
    if (ci.customDetails?.frosting)
      lines.push(`   • Frosting: ${ci.customDetails.frosting}`);
    if (ci.customDetails?.addOns?.length)
      lines.push(`   • Add-ons: ${ci.customDetails.addOns.join(", ")}`);
    if (ci.customMessage) lines.push(`   • Inscription: "${ci.customMessage}"`);
  });

  lines.push(`--------------------------------`);
  lines.push(`Subtotal: ${formatPrice(subtotal, currency, storeConfig)}`);
  if (discountAmount > 0) {
    lines.push(
      `Discount${promoCode ? ` (${promoCode})` : ""}: -${formatPrice(
        discountAmount,
        currency,
        storeConfig
      )}`
    );
  }
  lines.push(
    `Delivery: ${
      deliveryFee === 0
        ? "FREE"
        : formatPrice(deliveryFee, currency, storeConfig)
    }`
  );
  lines.push(
    `*TOTAL: ${formatPrice(totalAmount, currency, storeConfig)}* (${currency})`
  );
  lines.push(`--------------------------------`);
  lines.push(
    `Please confirm availability and payment details for order ${
      orderReference || ""
    }.`
  );

  return lines.join("\n");
}

/**
 * Generates a safe WhatsApp wa.me link with encoded text.
 */
export function getWhatsAppUrl(
  message,
  whatsappNumber = DEFAULT_STORE_CONFIG.whatsappNumber
) {
  const cleanNum = String(
    whatsappNumber || DEFAULT_STORE_CONFIG.whatsappNumber
  ).replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
}

/**
 * Exports an array of plain objects to a downloadable CSV file.
 */
export function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvLines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(",")),
  ];
  const blob = new Blob([csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Formats Firestore Timestamp, ISO string, or Date cleanly.
 */
export function formatDateTime(value) {
  if (!value) return "—";
  let d;
  if (typeof value?.toDate === "function") {
    d = value.toDate();
  } else if (value instanceof Date) {
    d = value;
  } else {
    d = new Date(value);
  }
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function slugify(text) {
  return (
    String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
  );
}
