import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { DEFAULT_DELIVERY_SETTINGS } from '../../config/layoutConfig.js';
import { submitCustomerOrder, validatePromoCode } from '../../services/orderService.js';
import { formatPrice, generateWhatsAppOrderMessage, getWhatsAppUrl } from '../../utils/formatters.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function CartCheckout({
  cartItems = [],
  currency,
  storeConfig,
  deliverySettings = DEFAULT_DELIVERY_SETTINGS,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseCakes,
  onShowToast,
}) {
  const activeAreas = useMemo(
    () => (deliverySettings?.areas || DEFAULT_DELIVERY_SETTINGS.areas).filter((a) => a.enabled !== false),
    [deliverySettings]
  );

  const timeSlots = deliverySettings?.timeSlots?.length
    ? deliverySettings.timeSlots
    : DEFAULT_DELIVERY_SETTINGS.timeSlots;

  const [customerDetails, setCustomerDetails] = useState({
    customerName: '',
    customerPhone: '',
    whatsappNumber: '',
    customerEmail: '',
    deliveryType: 'delivery',
    deliveryArea: activeAreas[0]?.name || '',
    deliveryAddress: '',
    eventDate: '',
    eventTimeSlot: timeSlots[0] || 'Morning (9:00 AM – 1:00 PM)',
    specialNotes: '',
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoFeedback, setPromoFeedback] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedOrderRecord, setSavedOrderRecord] = useState(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const subtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + Number(item.unitPrice || 0) * Number(item.quantity || 1), 0),
    [cartItems]
  );

  const selectedAreaObj = activeAreas.find((a) => a.name === customerDetails.deliveryArea) || activeAreas[0];

  const baseDeliveryFee = useMemo(() => {
    if (customerDetails.deliveryType === 'pickup') return 0;
    if (!selectedAreaObj) return 0;
    if (currency === 'GBP') return Number(selectedAreaObj.feeGBP || 0);
    if (currency === 'USD') return Number(selectedAreaObj.feeUSD || 0);
    return Number(selectedAreaObj.feeNGN || 0);
  }, [customerDetails.deliveryType, selectedAreaObj, currency]);

  const freeThreshold =
    currency === 'GBP'
      ? Number(deliverySettings?.freeDeliveryThresholdGBP || 0)
      : currency === 'USD'
      ? Number(deliverySettings?.freeDeliveryThresholdUSD || 0)
      : Number(deliverySettings?.freeDeliveryThresholdNGN || 0);

  const qualifiesFreeDelivery =
    customerDetails.deliveryType === 'delivery' && freeThreshold > 0 && subtotal >= freeThreshold;

  const deliveryFee = qualifiesFreeDelivery ? 0 : baseDeliveryFee;
  const discountAmount = appliedPromo?.discountAmount || 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyPromo = async () => {
    setPromoLoading(true);
    setPromoFeedback('');
    try {
      const res = await validatePromoCode(promoInput, subtotal, currency);
      if (res.valid) {
        setAppliedPromo(res);
        setPromoFeedback(res.message);
        onShowToast?.(res.message);
      } else {
        setAppliedPromo(null);
        setPromoFeedback(res.message);
      }
    } finally {
      setPromoLoading(false);
    }
  };

  const validateCheckoutForm = () => {
    if (!customerDetails.customerName.trim()) return 'Please enter your full name.';
    if (!customerDetails.customerPhone.trim() || customerDetails.customerPhone.trim().length < 6) {
      return 'Please enter a valid WhatsApp / phone number.';
    }
    if (customerDetails.deliveryType === 'delivery' && !customerDetails.deliveryAddress.trim()) {
      return 'Please provide your delivery street address.';
    }
    if (!customerDetails.eventDate) return 'Please choose your needed delivery or pickup date.';
    const blocked = deliverySettings?.unavailableDates || [];
    if (blocked.includes(customerDetails.eventDate)) {
      return `Sorry, ${customerDetails.eventDate} is unavailable for deliveries/pickups. Please select another date.`;
    }
    return '';
  };

  // CRITICAL WORKFLOW: Save order to Firestore BEFORE opening WhatsApp
  const handleSaveOrderAndShowReceipt = async (openWhatsAppImmediately = false) => {
    const err = validateCheckoutForm();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    setSubmitting(true);

    try {
      const created = await submitCustomerOrder({
        cartItems,
        customerDetails,
        subtotal,
        discountAmount,
        promoCode: appliedPromo?.promo?.code || '',
        deliveryFee,
        total: totalAmount,
        currency,
        orderPrefix: storeConfig?.orderPrefix || 'IC',
      });

      setSavedOrderRecord(created);
      setReceiptModalOpen(true);
      onShowToast?.(`Order ${created.orderReference} saved! Please send the message in WhatsApp.`);

      if (openWhatsAppImmediately) {
        const msg = generateWhatsAppOrderMessage({
          orderReference: created.orderReference,
          cartItems,
          customerDetails,
          subtotal,
          discountAmount,
          promoCode: appliedPromo?.promo?.code || '',
          deliveryFee,
          totalAmount,
          currency,
          storeConfig,
        });
        window.open(getWhatsAppUrl(msg, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      setFormError(error?.message || 'Could not submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const receiptMessage = useMemo(() => {
    return generateWhatsAppOrderMessage({
      orderReference: savedOrderRecord?.orderReference || 'PENDING-SUBMIT',
      cartItems,
      customerDetails,
      subtotal,
      discountAmount,
      promoCode: appliedPromo?.promo?.code || '',
      deliveryFee,
      totalAmount,
      currency,
      storeConfig,
    });
  }, [savedOrderRecord, cartItems, customerDetails, subtotal, discountAmount, appliedPromo, deliveryFee, totalAmount, currency, storeConfig]);

  const handleCopyReceipt = () => {
    navigator.clipboard.writeText(receiptMessage);
    setCopied(true);
    onShowToast?.('WhatsApp Order Receipt copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsAppFromModal = () => {
    window.open(getWhatsAppUrl(receiptMessage, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-[#fdf2f4] rounded-full flex items-center justify-center mx-auto text-[#944552] border border-[#ffd9dd]">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="sf-heading text-3xl text-[#2b1613]">Your Selection is Empty</h2>
          <p className="text-sm text-[#534344] max-w-md mx-auto">
            You haven't added any artisanal cakes to your tray yet. Explore our handcrafted collection or build your bespoke dream cake.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseCakes}
          className="inline-flex items-center gap-2 sf-btn-primary font-bold text-sm px-8 py-3.5 shadow-md cursor-pointer"
        >
          <span>Explore Cakes Collection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-10"
      style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#ffd9dd]/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#944552]">Order Confirmation</span>
          <h1 className="sf-heading text-3xl sm:text-4xl text-[#2b1613]">
            Your <span className="italic text-[#944552]">Selection</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          className="text-xs font-semibold text-red-600 hover:text-red-800 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Selection Tray</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Items */}
          <div className="space-y-4">
            {cartItems.map((cartItem) => (
              <div
                key={cartItem.cartId}
                className="sf-card p-4 sm:p-5 border flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <SafeImage
                    src={cartItem.item?.primaryImage || cartItem.item?.image}
                    alt={cartItem.item?.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-[#ffd9dd] shrink-0"
                  />
                  <div className="space-y-1">
                    <h4 className="sf-heading text-base sm:text-lg text-[#2b1613]">{cartItem.item?.name}</h4>
                    {cartItem.selectedSize && <p className="text-xs text-[#79545c]">Size: {cartItem.selectedSize}</p>}
                    {cartItem.selectedFlavor && <p className="text-xs text-[#79545c]">Flavor: {cartItem.selectedFlavor}</p>}
                    {cartItem.customMessage && (
                      <p className="text-xs text-[#944552] font-semibold">Piped Message: "{cartItem.customMessage}"</p>
                    )}
                    {cartItem.customDetails?.addOns?.length > 0 && (
                      <p className="text-[11px] text-[#534344]">Add-ons: {cartItem.customDetails.addOns.join(', ')}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-[#ffd9dd]">
                  <div className="flex items-center gap-2 bg-[#fdf2f4] rounded-full p-1 border border-[#ffd9dd]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(cartItem.cartId, cartItem.quantity - 1)}
                      className="w-6 h-6 rounded-full bg-white text-[#944552] flex items-center justify-center hover:bg-[#ffd9dd] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold px-1.5 text-[#2b1613] tabular-nums">{cartItem.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(cartItem.cartId, cartItem.quantity + 1)}
                      className="w-6 h-6 rounded-full bg-white text-[#944552] flex items-center justify-center hover:bg-[#ffd9dd] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <span className="sf-heading text-base font-bold text-[#944552]">
                      {formatPrice(cartItem.unitPrice * cartItem.quantity, currency, storeConfig)}
                    </span>
                    <span className="block text-[10px] text-[#79545c]">
                      {formatPrice(cartItem.unitPrice, currency, storeConfig)} each
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(cartItem.cartId)}
                    className="p-2 text-[#79545c] hover:text-red-600 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Customer & Delivery Details */}
          <div className="sf-card p-6 sm:p-7 border space-y-5">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#944552]" />
              <h3 className="sf-heading text-xl text-[#2b1613]">Delivery &amp; Event Details</h3>
            </div>

            {deliverySettings?.preparationNotice && (
              <p className="text-xs bg-[#fdf2f4] border border-[#ffd9dd] text-[#534344] px-3.5 py-2.5 rounded-xl">
                {deliverySettings.preparationNotice}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Your Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Chioma Adeleke"
                  value={customerDetails.customerName}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 0801 234 5678"
                  value={customerDetails.customerPhone}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, customerPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                  Email Address (Optional, for reference)
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={customerDetails.customerEmail}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, customerEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#534344] uppercase mb-1.5">Fulfillment Preference</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCustomerDetails({ ...customerDetails, deliveryType: 'delivery' })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs cursor-pointer ${
                    customerDetails.deliveryType === 'delivery'
                      ? 'bg-[#fdf2f4] border-[#944552] text-[#944552] ring-1 ring-[#944552]'
                      : 'bg-white border-[#ffd9dd] text-[#534344]'
                  }`}
                >
                  Doorstep Delivery
                </button>
                <button
                  type="button"
                  disabled={deliverySettings?.pickupEnabled === false}
                  onClick={() => setCustomerDetails({ ...customerDetails, deliveryType: 'pickup' })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs cursor-pointer disabled:opacity-50 ${
                    customerDetails.deliveryType === 'pickup'
                      ? 'bg-[#fdf2f4] border-[#944552] text-[#944552] ring-1 ring-[#944552]'
                      : 'bg-white border-[#ffd9dd] text-[#534344]'
                  }`}
                >
                  Free Studio Pickup
                </button>
              </div>
            </div>

            {customerDetails.deliveryType === 'pickup' && deliverySettings?.pickupInstructions && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                {deliverySettings.pickupInstructions}
              </div>
            )}

            {customerDetails.deliveryType === 'delivery' && (
              <div className="space-y-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Select Delivery Zone</label>
                  <select
                    value={customerDetails.deliveryArea}
                    onChange={(e) => setCustomerDetails({ ...customerDetails, deliveryArea: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl bg-white focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  >
                    {activeAreas.map((area) => {
                      const fee = currency === 'GBP' ? area.feeGBP : currency === 'USD' ? area.feeUSD : area.feeNGN;
                      return (
                        <option key={area.id || area.name} value={area.name}>
                          {area.name} (+{formatPrice(fee, currency, storeConfig)})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                    Full Delivery Street Address *
                  </label>
                  <textarea
                    rows={2}
                    placeholder="House/Apartment number, Street name, Estate, Landmarks..."
                    value={customerDetails.deliveryAddress}
                    onChange={(e) => setCustomerDetails({ ...customerDetails, deliveryAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                  Needed Date / Event Date *
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={customerDetails.eventDate}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, eventDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl bg-white focus:ring-2 focus:ring-[#944552] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Preferred Time Slot</label>
                <select
                  value={customerDetails.eventTimeSlot}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, eventTimeSlot: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl bg-white focus:ring-2 focus:ring-[#944552] focus:outline-none"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                Special Delivery / Surprise Instructions
              </label>
              <input
                type="text"
                placeholder="e.g. This is a surprise gift, please call upon arrival..."
                value={customerDetails.specialNotes}
                onChange={(e) => setCustomerDetails({ ...customerDetails, specialNotes: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Summary & Order Submission */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="sf-card p-6 sm:p-7 border space-y-5">
            <h3 className="sf-heading text-2xl text-[#2b1613]">Order Summary</h3>

            {/* Promo Code Input */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#79545c] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (optional)"
                    className="w-full pl-8 pr-3 py-2 text-xs border border-[#ffd9dd] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#944552] uppercase"
                  />
                </div>
                <button
                  type="button"
                  disabled={promoLoading || !promoInput.trim()}
                  onClick={handleApplyPromo}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-[#944552] text-[#944552] hover:bg-[#fdf2f4] cursor-pointer disabled:opacity-50"
                >
                  {promoLoading ? 'Checking...' : 'Apply'}
                </button>
              </div>
              {promoFeedback && (
                <p className={`text-[11px] font-medium ${appliedPromo ? 'text-emerald-700' : 'text-red-600'}`}>
                  {promoFeedback}
                </p>
              )}
            </div>

            <div className="space-y-3 text-xs sm:text-sm border-y border-[#ffd9dd]/60 py-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#79545c]">Items Subtotal ({cartItems.length}):</span>
                <span className="font-bold text-[#2b1613]">{formatPrice(subtotal, currency, storeConfig)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({appliedPromo?.promo?.code}):</span>
                  <span className="font-bold">-{formatPrice(discountAmount, currency, storeConfig)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-[#79545c]">
                  Delivery ({customerDetails.deliveryType === 'pickup' ? 'Store Pickup' : customerDetails.deliveryArea}):
                </span>
                <span className="font-bold text-[#2b1613]">
                  {deliveryFee === 0 ? (qualifiesFreeDelivery ? 'FREE (Threshold Met)' : 'FREE') : formatPrice(deliveryFee, currency, storeConfig)}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-2 border-t border-[#ffd9dd]/40">
                <div>
                  <span className="font-bold text-sm text-[#2b1613] block">Total Amount</span>
                  <span className="text-[10px] text-[#79545c]">Saved to our kitchen queue upon submit</span>
                </div>
                <span className="sf-heading text-3xl font-bold text-[#944552]">
                  {formatPrice(totalAmount, currency, storeConfig)}
                </span>
              </div>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSaveOrderAndShowReceipt(true)}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm sm:text-base py-4 rounded-full shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageCircle className="w-5 h-5 fill-white" />}
                <span>{submitting ? 'Saving Order...' : 'Submit Order & Open WhatsApp'}</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSaveOrderAndShowReceipt(false)}
                className="w-full flex items-center justify-center gap-2 sf-btn-primary font-bold text-xs sm:text-sm py-3 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>Save Order &amp; Preview Receipt</span>
              </button>

              <p className="text-[11px] text-center text-[#79545c] pt-1">
                Your order is recorded immediately in our system, then WhatsApp opens with your pre-filled receipt — simply press Send in WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Preview Modal after Firestore Save */}
      {receiptModalOpen && savedOrderRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#ffd9dd] relative max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#ffd9dd]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="sf-heading text-xl text-[#2b1613]">
                    Order Saved · {savedOrderRecord.orderReference}
                  </h3>
                  <p className="text-[11px] text-[#79545c]">
                    Press "Open in WhatsApp" and tap Send to message our bakers directly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 p-4 rounded-2xl bg-[#EFEAE2] overflow-y-auto flex-1 font-mono text-xs text-[#111b21] border border-[#d1c7bc] shadow-inner">
              <div className="bg-[#DCF8C6] p-4 rounded-xl rounded-tr-none shadow-sm whitespace-pre-wrap leading-relaxed">
                {receiptMessage}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyReceipt}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full border border-[#944552] text-[#944552] font-bold text-xs hover:bg-[#fdf2f4] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy Receipt'}</span>
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsAppFromModal}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Open in WhatsApp</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setReceiptModalOpen(false);
                onClearCart?.();
              }}
              className="mt-3 text-xs text-center text-[#79545c] hover:text-[#944552] underline cursor-pointer"
            >
              Done — Clear Tray &amp; Continue Browsing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
