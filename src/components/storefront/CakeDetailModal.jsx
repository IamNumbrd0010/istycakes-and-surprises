import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Heart, MessageCircle, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { formatPrice, getItemPrice, getWhatsAppUrl } from '../../utils/formatters.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function CakeDetailModal({
  cake,
  currency,
  storeConfig,
  onClose,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
}) {
  const images = useMemo(() => {
    if (!cake) return [];
    const list = Array.isArray(cake.images) && cake.images.length > 0 ? cake.images : [cake.primaryImage || cake.image];
    return list.filter(Boolean);
  }, [cake]);

  const sizeOptions = useMemo(() => {
    if (cake?.variations && cake.variations.length > 0) {
      return cake.variations.map((label, idx) => ({
        label,
        multiplier: idx === 0 ? 0.85 : idx === 1 ? 1.0 : idx === 2 ? 1.4 : 1.9,
      }));
    }
    return [
      { label: '6" (Serves 8–10)', multiplier: 0.8 },
      { label: '8" (Serves 15–20)', multiplier: 1.0 },
      { label: '10" (Serves 25–35)', multiplier: 1.45 },
      { label: '2-Tier Grand (Serves 40+)', multiplier: 2.1 },
    ];
  }, [cake]);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [hasAcrylicTopper, setHasAcrylicTopper] = useState(false);

  useEffect(() => {
    if (!cake) return;
    setActiveImgIdx(0);
    setQuantity(Math.max(1, Number(cake.minOrderQuantity || 1)));
    setSelectedSize(sizeOptions[1]?.label || sizeOptions[0]?.label || 'Standard');
    setSelectedFlavor(cake.flavorNotes?.[0] || 'Madagascar Vanilla');
    setCustomMessage('');
    setHasAcrylicTopper(false);
  }, [cake, sizeOptions]);

  if (!cake) return null;

  const basePrice = getItemPrice(cake, currency, storeConfig, true);
  const activeSizeObj = sizeOptions.find((s) => s.label === selectedSize) || sizeOptions[0];
  const sizeMultiplier = activeSizeObj?.multiplier || 1.0;
  const topperPrice = hasAcrylicTopper ? (currency === 'NGN' ? 4500 : currency === 'GBP' ? 4.5 : 6) : 0;
  const unitPrice = Math.round((basePrice * sizeMultiplier + topperPrice) * 100) / 100;
  const totalPrice = unitPrice * quantity;
  const minQty = Math.max(1, Number(cake.minOrderQuantity || 1));

  const handleAdd = () => {
    if (cake.isSoldOut) return;
    onAddToCart({
      cartId: `cake-${cake.id}-${Date.now()}`,
      item: {
        ...cake,
        image: images[0] || cake.primaryImage || cake.image,
      },
      quantity,
      selectedSize,
      selectedFlavor,
      customMessage: customMessage.trim() || undefined,
      customDetails: hasAcrylicTopper ? { addOns: ['Gold Mirror Acrylic Cake Topper'] } : undefined,
      unitPrice,
      currency,
    });
    onClose();
  };

  const handleWhatsAppInquiry = () => {
    const msg = `Hello ${storeConfig?.storeName || 'IstyCakes'}! I'm interested in ordering "${cake.name}" (${selectedSize}, ${selectedFlavor}).${
      customMessage ? ` Custom message: "${customMessage}".` : ''
    } Can you confirm availability?`;
    window.open(getWhatsAppUrl(msg, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#ffd9dd] relative text-[#2b1613]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 shadow text-[#79545c] hover:text-[#944552] flex items-center justify-center cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gallery Hero */}
        <div className="relative aspect-[16/9] w-full bg-[#FFF8F7] overflow-hidden">
          <SafeImage
            src={images[activeImgIdx] || images[0]}
            alt={cake.name}
            fallbackTitle={cake.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          <button
            type="button"
            onClick={() => onToggleFavorite(cake.id)}
            className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-[#944552] cursor-pointer"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-[#944552]' : ''}`} />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <div className="flex items-center gap-2 text-xs opacity-90">
              {cake.badge && <span className="font-bold uppercase tracking-wider">{cake.badge}</span>}
              {cake.preparationTime && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {cake.preparationTime}
                  </span>
                </>
              )}
              {cake.rating && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" /> {Number(cake.rating).toFixed(1)}
                  </span>
                </>
              )}
            </div>
            <h2 className="sf-heading text-2xl sm:text-3xl mt-1">{cake.name}</h2>
          </div>
        </div>

        {/* Multi-image Thumbnails */}
        {images.length > 1 && (
          <div className="flex items-center gap-2 px-6 pt-4 overflow-x-auto">
            {images.map((imgUrl, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setActiveImgIdx(idx)}
                className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                  activeImgIdx === idx ? 'border-[#944552]' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <SafeImage src={imgUrl} alt={`${cake.name} ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <p className="text-xs sm:text-sm text-[#534344] leading-relaxed">
            {cake.fullDescription || cake.shortDescription || cake.description}
          </p>

          {/* Size Options */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#534344]">
              Select Cake Size &amp; Servings
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {sizeOptions.map((sz) => {
                const isSelected = selectedSize === sz.label;
                const adjusted = Math.round(basePrice * sz.multiplier * 100) / 100;
                return (
                  <button
                    type="button"
                    key={sz.label}
                    onClick={() => setSelectedSize(sz.label)}
                    className={`p-2.5 rounded-xl border text-center text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#944552] bg-[#fdf2f4] text-[#944552] font-bold ring-1 ring-[#944552]'
                        : 'border-[#ffd9dd] bg-white text-[#534344] hover:bg-[#fffbfb]'
                    }`}
                  >
                    <span className="block truncate">{sz.label}</span>
                    <span className="block text-[11px] font-bold text-[#944552] mt-1 tabular-nums">
                      {formatPrice(adjusted, currency, storeConfig)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flavor Options */}
          {cake.flavorNotes && cake.flavorNotes.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#534344]">
                Preferred Flavor Filling
              </label>
              <div className="flex flex-wrap gap-2">
                {cake.flavorNotes.map((flavor) => (
                  <button
                    type="button"
                    key={flavor}
                    onClick={() => setSelectedFlavor(flavor)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedFlavor === flavor
                        ? 'bg-[#944552] text-white border-[#944552]'
                        : 'bg-white text-[#534344] border-[#ffd9dd] hover:border-[#944552]'
                    }`}
                  >
                    {flavor}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Piped Message */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#534344]">
              Custom Piped Message (Complimentary)
            </label>
            <input
              type="text"
              placeholder="e.g. Happy 25th Birthday Tolu!"
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
            />
          </div>

          {/* Gold Topper Add-on */}
          <div
            onClick={() => setHasAcrylicTopper(!hasAcrylicTopper)}
            className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
              hasAcrylicTopper ? 'bg-[#fdf2f4] border-[#944552] ring-1 ring-[#944552]' : 'bg-white border-[#ffd9dd]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  hasAcrylicTopper ? 'bg-[#944552] border-[#944552]' : 'border-gray-300'
                }`}
              >
                {hasAcrylicTopper && <Check className="w-3 h-3 text-white" />}
              </div>
              <div>
                <span className="font-bold text-xs text-[#2b1613]">Add Gold Mirror Acrylic Cake Topper</span>
                <p className="text-[10px] text-[#79545c]">"Happy Birthday", "Bride to Be", or Custom Name</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#944552] tabular-nums">
              +{formatPrice(currency === 'NGN' ? 4500 : currency === 'GBP' ? 4.5 : 6, currency, storeConfig)}
            </span>
          </div>

          {/* Quantity & Actions */}
          <div className="pt-4 border-t border-[#ffd9dd] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#534344]">Quantity:</span>
              <div className="flex items-center gap-2 bg-[#fdf2f4] rounded-full p-1 border border-[#ffd9dd]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(minQty, quantity - 1))}
                  className="w-7 h-7 rounded-full bg-white text-[#944552] flex items-center justify-center hover:bg-[#ffd9dd] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold px-2 text-[#2b1613] tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-7 h-7 rounded-full bg-white text-[#944552] flex items-center justify-center hover:bg-[#ffd9dd] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="px-4 py-3 rounded-full border border-[#ffd9dd] text-[#944552] text-xs font-bold hover:bg-[#fdf2f4] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask on WhatsApp</span>
              </button>

              <button
                type="button"
                disabled={cake.isSoldOut}
                onClick={handleAdd}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 sf-btn-primary font-bold text-xs sm:text-sm px-6 py-3.5 shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="tabular-nums">
                  {cake.isSoldOut ? 'Sold Out' : `Add to Selection (${formatPrice(totalPrice, currency, storeConfig)})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
