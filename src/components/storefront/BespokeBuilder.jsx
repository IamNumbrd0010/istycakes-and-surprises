import React, { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, MessageCircle, ShoppingBag, Sparkles, Upload } from 'lucide-react';
import { DEFAULT_BESPOKE_OPTIONS } from '../../config/layoutConfig.js';
import { formatPrice, getWhatsAppUrl } from '../../utils/formatters.js';
import { getCloudinaryConfig, uploadImageToCloudinary } from '../../services/uploadService.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function BespokeBuilder({
  bespokeOptions = DEFAULT_BESPOKE_OPTIONS,
  currency,
  storeConfig,
  onAddCustomToCart,
  onShowToast,
}) {
  const bases = useMemo(
    () => (bespokeOptions?.bases || DEFAULT_BESPOKE_OPTIONS.bases).filter((b) => b.enabled !== false),
    [bespokeOptions]
  );
  const sizes = useMemo(
    () => (bespokeOptions?.sizes || DEFAULT_BESPOKE_OPTIONS.sizes).filter((s) => s.enabled !== false),
    [bespokeOptions]
  );
  const flavors = useMemo(
    () => (bespokeOptions?.flavors || DEFAULT_BESPOKE_OPTIONS.flavors).filter((f) => f.enabled !== false),
    [bespokeOptions]
  );
  const frostings = useMemo(
    () => (bespokeOptions?.frostings || DEFAULT_BESPOKE_OPTIONS.frostings).filter((f) => f.enabled !== false),
    [bespokeOptions]
  );
  const addOns = useMemo(
    () => (bespokeOptions?.addOns || DEFAULT_BESPOKE_OPTIONS.addOns).filter((a) => a.enabled !== false),
    [bespokeOptions]
  );
  const inspirationPresets = useMemo(
    () => bespokeOptions?.inspirationPresets || DEFAULT_BESPOKE_OPTIONS.inspirationPresets,
    [bespokeOptions]
  );

  const [selectedBase, setSelectedBase] = useState(bases[0] || DEFAULT_BESPOKE_OPTIONS.bases[0]);
  const [selectedSize, setSelectedSize] = useState(sizes[1] || sizes[0] || DEFAULT_BESPOKE_OPTIONS.sizes[0]);
  const [selectedFlavor, setSelectedFlavor] = useState(flavors[0] || DEFAULT_BESPOKE_OPTIONS.flavors[0]);
  const [selectedFrosting, setSelectedFrosting] = useState(frostings[0] || DEFAULT_BESPOKE_OPTIONS.frostings[0]);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [selectedInspiration, setSelectedInspiration] = useState(
    inspirationPresets[0] || DEFAULT_BESPOKE_OPTIONS.inspirationPresets[0]
  );
  const [customMessage, setCustomMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [customUploadedImg, setCustomUploadedImg] = useState('');
  const [uploadingRef, setUploadingRef] = useState(false);

  // Sync defaults if options update from Firestore
  useEffect(() => {
    if (bases.length && !bases.find((b) => b.id === selectedBase?.id)) setSelectedBase(bases[0]);
    if (sizes.length && !sizes.find((s) => s.id === selectedSize?.id)) setSelectedSize(sizes[1] || sizes[0]);
    if (flavors.length && !flavors.find((f) => f.id === selectedFlavor?.id)) setSelectedFlavor(flavors[0]);
    if (frostings.length && !frostings.find((f) => f.id === selectedFrosting?.id)) setSelectedFrosting(frostings[0]);
    if (inspirationPresets.length && !inspirationPresets.find((i) => i.id === selectedInspiration?.id)) {
      setSelectedInspiration(inspirationPresets[0]);
    }
  }, [bases, sizes, flavors, frostings, inspirationPresets, selectedBase, selectedSize, selectedFlavor, selectedFrosting, selectedInspiration]);

  const toggleAddOn = (addonId) => {
    setSelectedAddOns((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const getCurrencyField = (obj, fieldPrefix) => {
    if (!obj) return 0;
    const rate = storeConfig?.currencies?.[currency]?.rateFromNGN ?? 1;
    if (currency === 'NGN') return Number(obj[`${fieldPrefix}NGN`] || 0);
    if (currency === 'GBP') {
      const explicit = Number(obj[`${fieldPrefix}GBP`] || 0);
      return explicit > 0 ? explicit : Math.round(Number(obj[`${fieldPrefix}NGN`] || 0) * rate * 100) / 100;
    }
    const explicit = Number(obj[`${fieldPrefix}USD`] || 0);
    return explicit > 0 ? explicit : Math.round(Number(obj[`${fieldPrefix}NGN`] || 0) * rate * 100) / 100;
  };

  const totalPrice = useMemo(() => {
    let total = 0;
    total += getCurrencyField(selectedSize, 'basePrice');
    total += getCurrencyField(selectedBase, 'price');
    total += getCurrencyField(selectedFlavor, 'price');
    selectedAddOns.forEach((id) => {
      const addon = addOns.find((a) => a.id === id);
      if (addon) total += getCurrencyField(addon, 'price');
    });
    if (customMessage.trim() && Number(bespokeOptions?.inscriptionFeeNGN || 0) > 0) {
      total += getCurrencyField({ priceNGN: bespokeOptions.inscriptionFeeNGN }, 'price');
    }
    return Math.round(total * 100) / 100;
  }, [selectedSize, selectedBase, selectedFlavor, selectedAddOns, addOns, customMessage, bespokeOptions, currency]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cloudCfg = getCloudinaryConfig(storeConfig);
    if (cloudCfg.isConfigured) {
      setUploadingRef(true);
      try {
        const res = await uploadImageToCloudinary(file, storeConfig, 'bespoke-references');
        setCustomUploadedImg(res.url);
        onShowToast?.('Inspiration photo uploaded to Cloudinary.');
      } catch (err) {
        onShowToast?.(err?.message || 'Could not upload inspiration photo.');
      } finally {
        setUploadingRef(false);
      }
      return;
    }
    // Fallback local preview only (not saved to Firestore product catalog)
    const objectUrl = URL.createObjectURL(file);
    setCustomUploadedImg(objectUrl);
    onShowToast?.('Inspiration preview attached. Send directly via WhatsApp if needed.');
  };

  const handleAddToCart = () => {
    const activeImage = customUploadedImg || selectedInspiration?.image || '';
    const addOnNames = selectedAddOns
      .map((id) => addOns.find((a) => a.id === id)?.name)
      .filter(Boolean);

    const customData = {
      baseType: selectedBase?.name || '',
      size: `${selectedSize?.label || ''} (${selectedSize?.serves || ''})`,
      flavor: selectedFlavor?.name || '',
      frosting: selectedFrosting?.name || '',
      addOns: addOnNames,
      message: customMessage,
      inspirationImage: activeImage.startsWith('blob:') ? '' : activeImage,
      inspirationNote: specialInstructions,
    };

    onAddCustomToCart({
      cartId: `custom-${Date.now()}`,
      item: {
        id: `custom-${Date.now()}`,
        name: `Bespoke ${selectedBase?.name || 'Cake'} (${selectedSize?.label || ''})`,
        shortDescription: `Custom cake with ${selectedFlavor?.name || ''} and ${selectedFrosting?.name || ''}.`,
        image: activeImage,
        primaryImage: activeImage,
        servingSize: selectedSize?.serves || '',
      },
      quantity: 1,
      selectedSize: selectedSize?.label || '',
      selectedFlavor: selectedFlavor?.name || '',
      customMessage: customMessage.trim() || undefined,
      customDetails: customData,
      unitPrice: totalPrice,
      currency,
    });
  };

  const handleQuickWhatsApp = () => {
    const addOnNames = selectedAddOns
      .map((id) => addOns.find((a) => a.id === id)?.name)
      .filter(Boolean)
      .join(', ');

    const msg = `Hello ${storeConfig?.storeName || 'IstyCakes'}! I customized a bespoke cake on your website:
• Size: ${selectedSize?.label} (${selectedSize?.serves})
• Base Sponge: ${selectedBase?.name}
• Flavor Profile: ${selectedFlavor?.name}
• Frosting Style: ${selectedFrosting?.name}
• Luxury Add-ons: ${addOnNames || 'None'}
${customMessage ? `• Message on Cake: "${customMessage}"\n` : ''}${specialInstructions ? `• Notes: ${specialInstructions}\n` : ''}• Estimated Price: ${formatPrice(totalPrice, currency, storeConfig)}

Can you confirm availability and preparation timeline?`;

    window.open(getWhatsAppUrl(msg, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-10"
      style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
    >
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#944552] bg-[#fdf2f4] px-3.5 py-1.5 rounded-full border border-[#ffd9dd]">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Interactive Bespoke Studio</span>
        </div>
        <h1 className="sf-heading text-3xl sm:text-4xl lg:text-5xl" style={{ color: 'var(--sf-heading, #2b1613)' }}>
          Build Your <span className="italic" style={{ color: 'var(--sf-primary, #944552)' }}>Own Cake</span>
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--sf-body, #534344)' }}>
          Craft a masterpiece tailored to your exact taste. Select your preferences below and let our artisans bring your vision to life.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Base Sponge */}
          <div className="sf-card p-6 border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
                <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">1</span>
                Select Base Sponge
              </h3>
              <span className="text-xs text-[#79545c]">Required</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bases.map((base) => {
                const isSelected = selectedBase?.id === base.id;
                const extra = getCurrencyField(base, 'price');
                return (
                  <button
                    type="button"
                    key={base.id}
                    onClick={() => setSelectedBase(base)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected ? 'border-[#944552] bg-[#fdf2f4] ring-1 ring-[#944552]' : 'border-[#ffd9dd] bg-white hover:bg-[#fffbfb]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#2b1613]">{base.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#944552]" />}
                      </div>
                      <p className="text-xs text-[#534344] mt-1">{base.desc}</p>
                    </div>
                    {extra > 0 && (
                      <span className="text-xs font-bold text-[#944552] mt-2 block tabular-nums">
                        +{formatPrice(extra, currency, storeConfig)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Size & Portions */}
          <div className="sf-card p-6 border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
                <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">2</span>
                Choose Size &amp; Portions
              </h3>
              <span className="text-xs text-[#79545c]">Required</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sizes.map((sz) => {
                const isSelected = selectedSize?.id === sz.id;
                const baseP = getCurrencyField(sz, 'basePrice');
                return (
                  <button
                    type="button"
                    key={sz.id}
                    onClick={() => setSelectedSize(sz)}
                    className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected ? 'border-[#944552] bg-[#fdf2f4] ring-1 ring-[#944552]' : 'border-[#ffd9dd] bg-white hover:bg-[#fffbfb]'
                    }`}
                  >
                    <span className="sf-heading text-lg text-[#2b1613] block">{sz.label}</span>
                    <span className="text-xs text-[#79545c] block mt-0.5">{sz.serves}</span>
                    <span className="text-xs font-bold text-[#944552] mt-2 block tabular-nums">
                      {formatPrice(baseP, currency, storeConfig)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Flavor & Filling */}
          <div className="sf-card p-6 border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
                <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">3</span>
                Flavor Profile &amp; Filling
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {flavors.map((flav) => {
                const isSelected = selectedFlavor?.id === flav.id;
                const flavPrice = getCurrencyField(flav, 'price');
                return (
                  <button
                    type="button"
                    key={flav.id}
                    onClick={() => setSelectedFlavor(flav)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected ? 'border-[#944552] bg-[#fdf2f4] ring-1 ring-[#944552]' : 'border-[#ffd9dd] bg-white hover:bg-[#fffbfb]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-[#2b1613]">{flav.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#944552]" />}
                      </div>
                      <p className="text-[11px] text-[#534344] mt-1">{flav.desc}</p>
                    </div>
                    {flavPrice > 0 && (
                      <span className="text-xs font-bold text-[#944552] mt-2 block tabular-nums">
                        +{formatPrice(flavPrice, currency, storeConfig)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Frosting & Finish */}
          <div className="sf-card p-6 border space-y-4">
            <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
              <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">4</span>
              Frosting &amp; Finish Style
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {frostings.map((fr) => {
                const isSelected = selectedFrosting?.id === fr.id;
                return (
                  <button
                    type="button"
                    key={fr.id}
                    onClick={() => setSelectedFrosting(fr)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected ? 'border-[#944552] bg-[#fdf2f4] ring-1 ring-[#944552]' : 'border-[#ffd9dd] bg-white hover:bg-[#fffbfb]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs sm:text-sm text-[#2b1613]">{fr.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#944552]" />}
                    </div>
                    <p className="text-[11px] text-[#534344] mt-1">{fr.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 5: Luxury Add-ons & Toppers */}
          <div className="sf-card p-6 border space-y-4">
            <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
              <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">5</span>
              Luxury Add-ons &amp; Toppers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addOns.map((addon) => {
                const isSelected = selectedAddOns.includes(addon.id);
                const addPrice = getCurrencyField(addon, 'price');
                return (
                  <button
                    type="button"
                    key={addon.id}
                    onClick={() => toggleAddOn(addon.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected ? 'border-[#944552] bg-[#fdf2f4] ring-1 ring-[#944552]' : 'border-[#ffd9dd] bg-white hover:bg-[#fffbfb]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-[#944552] border-[#944552]' : 'border-gray-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className="font-semibold text-xs text-[#2b1613]">{addon.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#944552] tabular-nums shrink-0">
                      +{formatPrice(addPrice, currency, storeConfig)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 6: Inspiration Reference */}
          <div className="sf-card p-6 border space-y-4">
            <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
              <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">6</span>
              Inspiration Reference
            </h3>
            <p className="text-xs text-[#534344]">
              Choose from our style presets or upload your own inspiration photo.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {inspirationPresets.map((insp) => (
                <button
                  type="button"
                  key={insp.id}
                  onClick={() => {
                    setSelectedInspiration(insp);
                    setCustomUploadedImg('');
                  }}
                  className={`rounded-xl overflow-hidden border-2 text-left relative aspect-square cursor-pointer transition-all ${
                    selectedInspiration?.id === insp.id && !customUploadedImg
                      ? 'border-[#944552] ring-2 ring-[#944552]'
                      : 'border-[#ffd9dd] opacity-85 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={insp.image} alt={insp.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1.5 text-center text-[10px] text-white font-medium truncate">
                    {insp.name}
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="border-2 border-dashed border-[#ffd9dd] hover:border-[#944552] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#FFF8F7]">
                {uploadingRef ? (
                  <Loader2 className="w-6 h-6 text-[#944552] animate-spin mb-1" />
                ) : (
                  <Upload className="w-6 h-6 text-[#944552] mb-1" />
                )}
                <span className="text-xs font-bold text-[#2b1613]">
                  {uploadingRef ? 'Uploading Image...' : 'Upload Your Own Inspiration Image'}
                </span>
                <span className="text-[10px] text-[#79545c]">PNG, JPG, WebP up to 10MB</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingRef} className="hidden" />
              </label>

              {customUploadedImg && (
                <div className="mt-3 flex items-center gap-3 p-3 bg-[#fdf2f4] rounded-xl border border-[#ffd9dd]">
                  <SafeImage src={customUploadedImg} alt="Uploaded inspiration" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-[#944552]">Custom Image Attached</p>
                    <p className="text-[10px] text-[#79545c]">Our cake decorators will review this design.</p>
                  </div>
                  <button type="button" onClick={() => setCustomUploadedImg('')} className="text-xs text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Step 7: Inscription & Special Notes */}
          {bespokeOptions?.inscriptionEnabled !== false && (
            <div className="sf-card p-6 border space-y-4">
              <h3 className="sf-heading text-xl flex items-center gap-2" style={{ color: 'var(--sf-heading, #2b1613)' }}>
                <span className="w-6 h-6 rounded-full bg-[#944552] text-white text-xs flex items-center justify-center font-bold">7</span>
                Message on Cake &amp; Special Notes
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                    Piped Text on Cake / Topper Plaque
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Happy 30th Birthday Chioma!"
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">
                    {bespokeOptions?.specialInstructionsLabel || 'Color Theme & Dietary Requests'}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Blush pink & gold palette, eggless sponge if possible..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Live Preview */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="sf-card p-6 sm:p-7 border space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#944552]">Live Cake Preview</span>
              <span className="text-xs font-semibold text-[#79545c]">
                {selectedSize?.label} · {selectedSize?.serves}
              </span>
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#FFF8F7] border border-[#ffd9dd]">
              <SafeImage
                src={customUploadedImg || selectedInspiration?.image}
                alt="Custom Cake Live Preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
                {customUploadedImg ? 'Your Uploaded Design' : selectedInspiration?.name}
              </div>
              {customMessage && (
                <div className="absolute bottom-2 inset-x-2 bg-white/95 text-[#944552] text-xs font-bold px-3 py-1.5 rounded-lg text-center shadow-sm truncate">
                  "{customMessage}"
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs border-y border-[#ffd9dd]/60 py-3.5">
              <div className="flex justify-between">
                <span className="text-[#79545c]">Sponge Base:</span>
                <span className="font-bold text-[#2b1613]">{selectedBase?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#79545c]">Size &amp; Portions:</span>
                <span className="font-bold text-[#2b1613]">
                  {selectedSize?.label} ({selectedSize?.serves})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#79545c]">Flavor:</span>
                <span className="font-bold text-[#2b1613]">{selectedFlavor?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#79545c]">Frosting Style:</span>
                <span className="font-bold text-[#2b1613]">{selectedFrosting?.name}</span>
              </div>
              {selectedAddOns.length > 0 && (
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[#79545c]">Add-ons:</span>
                  <span className="font-bold text-[#2b1613] text-right">
                    {selectedAddOns
                      .map((id) => addOns.find((a) => a.id === id)?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-xs text-[#79545c] block">Estimated Total</span>
                <span className="text-[11px] text-emerald-700 font-medium">Handcrafted to order</span>
              </div>
              <span className="sf-heading text-3xl font-bold text-[#944552] tabular-nums">
                {formatPrice(totalPrice, currency, storeConfig)}
              </span>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 sf-btn-primary font-bold text-sm py-3.5 shadow-md transition-transform hover:scale-[1.01] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Custom Cake to Selection</span>
              </button>

              <button
                type="button"
                onClick={handleQuickWhatsApp}
                className="w-full flex items-center justify-center gap-2 bg-[#fdf2f4] hover:bg-[#ffd9dd] text-[#944552] border border-[#d97d8a] font-bold text-xs py-3 rounded-full transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Direct WhatsApp Consultation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
