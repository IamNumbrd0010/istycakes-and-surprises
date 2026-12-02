import React, { useMemo, useState } from "react";
import { Filter, Heart, Plus, Search, Star } from "lucide-react";
import { DEFAULT_THEME_CONFIG } from "../../config/themeConfig.js";
import {
  formatPrice,
  getOriginalItemPrice,
  getProductStartingPrice,
} from "../../utils/formatters.js";
import { SafeImage } from "../shared/SafeImage.jsx";

export function CakesCatalog({
  cakes = [],
  categories = [],
  currency,
  storeConfig,
  theme = DEFAULT_THEME_CONFIG,
  onAddToCart,
  onQuickCustomize,
  favorites = [],
  onToggleFavorite,
  isFullPage = false,
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDietary, setSelectedDietary] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.isVisible !== false),
    [categories]
  );

  const filteredCakes = useMemo(() => {
    const list = cakes.filter((cake) => {
      if (cake.isAvailable === false) return false;
      const catId = cake.categoryId || cake.category;
      const matchesCategory =
        selectedCategory === "all" || catId === selectedCategory;
      const desc = cake.shortDescription || cake.description || "";
      const matchesSearch =
        cake.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cake.flavorNotes &&
          cake.flavorNotes.some((fn) =>
            fn.toLowerCase().includes(searchQuery.toLowerCase())
          ));
      const matchesDietary =
        selectedDietary === "all" ||
        (cake.dietary && cake.dietary.includes(selectedDietary));
      return matchesCategory && matchesSearch && matchesDietary;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) =>
          getProductStartingPrice(a, currency, storeConfig) -
          getProductStartingPrice(b, currency, storeConfig)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) =>
          getProductStartingPrice(b, currency, storeConfig) -
          getProductStartingPrice(a, currency, storeConfig)
      );
    }
    if (sortBy === "rating") {
      return [...list].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }
    return list;
  }, [
    cakes,
    selectedCategory,
    searchQuery,
    selectedDietary,
    sortBy,
    currency,
    storeConfig,
  ]);

  const gridCols = Number(theme?.components?.gridColumns || 4);
  const gridClass =
    gridCols === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : gridCols === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  const aspect = theme?.components?.imageAspectRatio || "4/3";
  const aspectClass =
    aspect === "1/1"
      ? "aspect-square"
      : aspect === "3/4"
      ? "aspect-[3/4]"
      : aspect === "16/10"
      ? "aspect-[16/10]"
      : "aspect-[4/3]";

  const cardLayout = theme?.components?.productCardLayout || "classic";

  return (
    <section
      className={`mx-auto px-4 sm:px-6 lg:px-8 ${
        isFullPage ? "py-10" : "py-14"
      }`}
      style={{ maxWidth: "var(--sf-container-max, 1280px)" }}>
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--sf-primary, #944552)" }}>
          Our Collection
        </span>
        <h2
          className="sf-heading text-3xl sm:text-4xl lg:text-5xl"
          style={{ color: "var(--sf-heading, #2b1613)" }}>
          Our{" "}
          <span
            className="italic"
            style={{ color: "var(--sf-primary, #944552)" }}>
            Perfect Cakes
          </span>
        </h2>
        <p
          className="text-base leading-relaxed"
          style={{ color: "var(--sf-body, #534344)" }}>
          Handcrafted with premium ingredients, our cakes are designed to be the
          perfect centerpiece for your most cherished celebrations.
        </p>
      </div>

      {/* Category & Filter Controls */}
      <div className="space-y-4 mb-10">
        <div className="flex items-center justify-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer border"
            style={{
              borderRadius: "var(--sf-btn-radius, 9999px)",
              backgroundColor:
                selectedCategory === "all"
                  ? "var(--sf-border, #ffd9dd)"
                  : "var(--sf-surface, #ffffff)",
              color:
                selectedCategory === "all"
                  ? "var(--sf-primary, #944552)"
                  : "var(--sf-body, #534344)",
              borderColor: "var(--sf-border, #ffd9dd)",
            }}>
            All Collections
          </button>
          {visibleCategories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer border"
              style={{
                borderRadius: "var(--sf-btn-radius, 9999px)",
                backgroundColor:
                  selectedCategory === cat.id
                    ? "var(--sf-border, #ffd9dd)"
                    : "var(--sf-surface, #ffffff)",
                color:
                  selectedCategory === cat.id
                    ? "var(--sf-primary, #944552)"
                    : "var(--sf-body, #534344)",
                borderColor: "var(--sf-border, #ffd9dd)",
              }}>
              {cat.name || cat.label}
            </button>
          ))}
        </div>

        {/* Search, Dietary & Sort */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-2 max-w-5xl mx-auto">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#79545c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search flavor, chocolate, red velvet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-14 py-2 text-xs sm:text-sm bg-white border rounded-full focus:outline-none focus:ring-2"
              style={{
                borderColor: "var(--sf-border, #ffd9dd)",
                color: "var(--sf-heading, #2b1613)",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#79545c] hover:text-[#944552]">
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-semibold flex items-center gap-1"
                style={{ color: "var(--sf-muted, #79545c)" }}>
                <Filter className="w-3 h-3" /> Diet:
              </span>
              {[
                { id: "all", label: "All" },
                { id: "vegan", label: "Vegan" },
                { id: "eggless", label: "Eggless" },
              ].map((diet) => (
                <button
                  type="button"
                  key={diet.id}
                  onClick={() => setSelectedDietary(diet.id)}
                  className="text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      selectedDietary === diet.id
                        ? "var(--sf-primary, #944552)"
                        : "#fff",
                    color:
                      selectedDietary === diet.id
                        ? "#fff"
                        : "var(--sf-muted, #79545c)",
                    borderColor:
                      selectedDietary === diet.id
                        ? "var(--sf-primary, #944552)"
                        : "var(--sf-border, #ffd9dd)",
                  }}>
                  {diet.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs px-3 py-1.5 rounded-full bg-white border focus:outline-none"
              style={{
                borderColor: "var(--sf-border, #ffd9dd)",
                color: "var(--sf-body, #534344)",
              }}
              aria-label="Sort cakes">
              <option value="featured">Featured Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredCakes.length === 0 ? (
        <div className="text-center py-16 sf-card border max-w-lg mx-auto p-8">
          <div className="w-12 h-12 rounded-full bg-[#fdf2f4] text-[#944552] flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3
            className="sf-heading text-xl"
            style={{ color: "var(--sf-heading, #2b1613)" }}>
            No cakes found
          </h3>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--sf-muted, #79545c)" }}>
            Try adjusting your search or filters to see our handcrafted
            creations.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
              setSelectedDietary("all");
            }}
            className="mt-4 px-5 py-2 sf-btn-primary text-xs font-bold cursor-pointer">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className={`grid ${gridClass} gap-6`}>
          {filteredCakes.map((cake) => {
            const price = getProductStartingPrice(
              cake,
              currency,
              storeConfig,
              true
            );
            const originalPrice =
              Array.isArray(cake.sizeOptions) &&
              cake.sizeOptions.some((option) => option.enabled !== false)
                ? null
                : getOriginalItemPrice(cake, currency, storeConfig);
            const isFav = favorites.includes(cake.id);
            const imageSrc =
              cake.primaryImage || cake.images?.[0] || cake.image;
            const description = cake.shortDescription || cake.description || "";

            return (
              <div
                key={cake.id}
                className="sf-card overflow-hidden border transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div
                  className={`relative ${aspectClass} w-full overflow-hidden cursor-pointer`}
                  style={{ backgroundColor: "var(--sf-surface-alt, #FFF8F7)" }}
                  onClick={() => onQuickCustomize(cake)}>
                  <SafeImage
                    src={imageSrc}
                    alt={cake.name}
                    fallbackTitle={cake.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {cake.isSoldOut ? (
                    <div className="absolute top-3 left-3 text-[11px] font-bold px-3 py-1 rounded-full bg-slate-900/90 text-white">
                      Sold Out
                    </div>
                  ) : (
                    cake.badge && (
                      <div className="absolute top-3 left-3 text-[11px] font-bold px-3 py-1 rounded-full bg-white/95 text-[#944552] border border-[#ffd9dd] shadow-sm">
                        {cake.badge}
                      </div>
                    )
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(cake.id);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#944552] hover:scale-110 transition-transform shadow cursor-pointer"
                    title={
                      isFav ? "Remove from favourites" : "Save to favourites"
                    }>
                    <Heart
                      className={`w-4 h-4 ${
                        isFav
                          ? "fill-[#944552] text-[#944552]"
                          : "text-[#79545c]"
                      }`}
                    />
                  </button>

                  {cardLayout === "overlay" ? (
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/40 to-transparent text-white">
                      <p className="text-[11px] opacity-90">
                        {cake.servingSize}
                      </p>
                      <h3 className="sf-heading text-lg leading-snug">
                        {cake.name}
                      </h3>
                    </div>
                  ) : (
                    cake.servingSize && (
                      <div className="absolute bottom-2.5 left-2.5 bg-black/65 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-0.5 rounded-md">
                        {cake.servingSize}
                      </div>
                    )
                  )}
                </div>

                <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
                  <div className="space-y-1.5">
                    {cardLayout !== "overlay" && (
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          onClick={() => onQuickCustomize(cake)}
                          className="sf-heading text-lg cursor-pointer hover:opacity-80 transition-opacity leading-snug"
                          style={{ color: "var(--sf-heading, #2b1613)" }}>
                          {cake.name}
                        </h3>
                        {cake.rating && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#b89222] shrink-0 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                            {Number(cake.rating).toFixed(1)}
                          </span>
                        )}
                      </div>
                    )}

                    {cardLayout !== "minimal" && (
                      <p
                        className="text-xs line-clamp-2 leading-relaxed"
                        style={{ color: "var(--sf-body, #534344)" }}>
                        {description}
                      </p>
                    )}

                    {cake.flavorNotes &&
                      cake.flavorNotes.length > 0 &&
                      cardLayout !== "minimal" && (
                        <div
                          className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]"
                          style={{ color: "var(--sf-muted, #79545c)" }}>
                          {cake.flavorNotes.slice(0, 2).map((note, idx) => (
                            <React.Fragment key={idx}>
                              {idx > 0 && <span aria-hidden="true">·</span>}
                              <span>{note}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                  </div>

                  <div
                    className="pt-3 border-t space-y-2.5"
                    style={{ borderColor: "var(--sf-border, #ffd9dd)" }}>
                    <div className="flex items-baseline justify-between">
                      <span
                        className="text-xs"
                        style={{ color: "var(--sf-muted, #79545c)" }}>
                        Starting from
                      </span>
                      <div className="flex items-baseline gap-2 tabular-nums">
                        {originalPrice && (
                          <span className="text-xs line-through text-slate-400">
                            {formatPrice(originalPrice, currency, storeConfig)}
                          </span>
                        )}
                        <span
                          className="sf-heading text-lg font-bold"
                          style={{ color: "var(--sf-primary, #944552)" }}>
                          {formatPrice(price, currency, storeConfig)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onQuickCustomize(cake)}
                        className="w-full text-xs font-semibold py-2 px-3 border transition-colors text-center cursor-pointer"
                        style={{
                          borderRadius: "var(--sf-btn-radius, 9999px)",
                          borderColor: "var(--sf-primary, #944552)",
                          color: "var(--sf-primary, #944552)",
                        }}>
                        Customize
                      </button>

                      <button
                        type="button"
                        disabled={cake.isSoldOut}
                        onClick={() => onAddToCart(cake)}
                        className="w-full text-xs font-bold py-2 px-3 sf-btn-primary transition-all flex items-center justify-center gap-1 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        <Plus className="w-3.5 h-3.5" />
                        <span>{cake.isSoldOut ? "Sold Out" : "Order Now"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
