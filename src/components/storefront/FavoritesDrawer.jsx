import React from "react";
import { Heart, ShoppingBag, Trash2, X } from "lucide-react";
import {
  formatPrice,
  getProductStartingPrice,
} from "../../utils/formatters.js";
import { SafeImage } from "../shared/SafeImage.jsx";

export function FavoritesDrawer({
  open,
  onClose,
  favoriteProducts = [],
  currency,
  storeConfig,
  onRemoveFavorite,
  onSelectCake,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-[#ffd9dd] text-[#2b1613]">
        <div className="p-5 border-b border-[#ffd9dd] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 fill-[#944552] text-[#944552]" />
            <h3 className="sf-heading text-xl">
              Saved Favourites ({favoriteProducts.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#fdf2f4] cursor-pointer">
            <X className="w-5 h-5 text-[#79545c]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {favoriteProducts.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <Heart className="w-10 h-10 text-[#ffd9dd] mx-auto" />
              <p className="text-sm font-semibold text-[#2b1613]">
                No favourite cakes yet
              </p>
              <p className="text-xs text-[#79545c]">
                Tap the heart icon on any cake to save it here for later.
              </p>
            </div>
          ) : (
            favoriteProducts.map((cake) => (
              <div
                key={cake.id}
                className="p-3 rounded-2xl border border-[#ffd9dd] bg-[#FFF8F7] flex items-center gap-3">
                <SafeImage
                  src={cake.primaryImage || cake.images?.[0] || cake.image}
                  alt={cake.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="sf-heading text-base truncate">{cake.name}</h4>
                  <p className="text-xs font-bold text-[#944552] tabular-nums">
                    {formatPrice(
                      getProductStartingPrice(cake, currency, storeConfig),
                      currency,
                      storeConfig
                    )}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCake(cake);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#944552] px-3 py-1 rounded-full cursor-pointer">
                      <ShoppingBag className="w-3 h-3" />
                      <span>Customize</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(cake.id)}
                      className="p-1 text-[#79545c] hover:text-red-600 cursor-pointer"
                      title="Remove">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
