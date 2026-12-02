import React, { useMemo, useState } from "react";
import { StorefrontThemeProvider } from "../components/shared/StorefrontThemeProvider.jsx";
import { AboutSection } from "../components/storefront/AboutSection.jsx";
import { BespokeBuilder } from "../components/storefront/BespokeBuilder.jsx";
import { CakeDetailModal } from "../components/storefront/CakeDetailModal.jsx";
import { CakesCatalog } from "../components/storefront/CakesCatalog.jsx";
import { CartCheckout } from "../components/storefront/CartCheckout.jsx";
import { CustomerReviews } from "../components/storefront/CustomerReviews.jsx";
import { FavoritesDrawer } from "../components/storefront/FavoritesDrawer.jsx";
import { Footer } from "../components/storefront/Footer.jsx";
import { HomepageRenderer } from "../components/storefront/HomepageRenderer.jsx";
import { Navbar } from "../components/storefront/Navbar.jsx";
import { NotificationToast } from "../components/storefront/NotificationToast.jsx";
import { WhatsAppFloatingButton } from "../components/storefront/WhatsAppFloatingButton.jsx";
import { useStore } from "../context/StoreContext.jsx";
import { getItemPrice } from "../utils/formatters.js";

const TAB_TO_PATH = {
  home: "/",
  cakes: "/cakes",
  bespoke: "/bespoke",
  about: "/about",
  reviews: "/reviews",
  cart: "/cart",
};

export function StorefrontApp({ activeTab = "home", navigate }) {
  const {
    storeConfig,
    activeTheme,
    activeHomepage,
    bespokeOptions,
    deliverySettings,
    products,
    categories,
    reviews,
    gallery,
    currency,
    setCurrency,
    cartItems,
    cartCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    toastMessage,
    setToastMessage,
    showToast,
  } = useStore();

  const [selectedCakeModal, setSelectedCakeModal] = useState(null);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  const handleNavigateTab = (tabId) => {
    navigate(TAB_TO_PATH[tabId] || "/");
  };

  const handleQuickAddCake = (cake) => {
    const activeSizes = Array.isArray(cake.sizeOptions)
      ? cake.sizeOptions.filter(
          (option) => option && option.enabled !== false && option.size
        )
      : [];
    const firstSize = activeSizes[0] || null;
    if (
      Array.isArray(cake.sizeOptions) &&
      cake.sizeOptions.length > 0 &&
      !firstSize
    )
      return;
    const unitPrice = getItemPrice(
      firstSize || cake,
      currency,
      storeConfig,
      true
    );
    const selectedSize = firstSize
      ? [
          firstSize.size,
          firstSize.tiers
            ? `${firstSize.tiers}${
                /^\s*tiers?$/i.test(firstSize.tiers)
                  ? ""
                  : ` ${Number(firstSize.tiers) === 1 ? "tier" : "tiers"}`
              }`
            : "",
          firstSize.servingSize,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";

    addToCart({
      cartId: `cake-${cake.id}-${Date.now()}`,
      item: {
        ...cake,
        image: cake.primaryImage || cake.images?.[0] || cake.image,
      },
      quantity: Math.max(1, Number(cake.minOrderQuantity || 1)),
      selectedSize,
      sizeOptionId: firstSize?.id || null,
      sizeOption: firstSize,
      selectedFlavor: cake.flavorNotes?.[0] || "",
      unitPrice,
      currency,
    });
  };

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  return (
    <StorefrontThemeProvider theme={activeTheme}>
      <Navbar
        activeTab={activeTab}
        onNavigateTab={handleNavigateTab}
        onOpenAdmin={() => navigate("/admin")}
        storeConfig={storeConfig}
        theme={activeTheme}
        cartCount={cartCount}
        currency={currency}
        setCurrency={setCurrency}
        favoriteCount={favorites.length}
        onOpenFavorites={() => setFavoritesOpen(true)}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <HomepageRenderer
            homepageConfig={activeHomepage}
            storeConfig={storeConfig}
            theme={activeTheme}
            products={products}
            categories={categories}
            reviews={reviews}
            gallery={gallery}
            currency={currency}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onAddToCart={handleQuickAddCake}
            onQuickCustomize={(cake) => setSelectedCakeModal(cake)}
            onNavigateTab={handleNavigateTab}
            onShowToast={showToast}
          />
        )}

        {activeTab === "cakes" && (
          <CakesCatalog
            cakes={products}
            categories={categories}
            currency={currency}
            storeConfig={storeConfig}
            theme={activeTheme}
            onAddToCart={handleQuickAddCake}
            onQuickCustomize={(cake) => setSelectedCakeModal(cake)}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            isFullPage
          />
        )}

        {activeTab === "bespoke" && (
          <BespokeBuilder
            bespokeOptions={bespokeOptions}
            currency={currency}
            storeConfig={storeConfig}
            onAddCustomToCart={(cartItem) => {
              addToCart(cartItem);
              handleNavigateTab("cart");
            }}
            onShowToast={showToast}
          />
        )}

        {activeTab === "about" && (
          <AboutSection
            aboutConfig={activeHomepage.about}
            storeConfig={storeConfig}
            onOpenBespoke={() => handleNavigateTab("bespoke")}
          />
        )}

        {activeTab === "reviews" && (
          <CustomerReviews
            testimonials={reviews}
            storeConfig={storeConfig}
            onShowToast={showToast}
            isFullPage
          />
        )}

        {activeTab === "cart" && (
          <CartCheckout
            cartItems={cartItems}
            currency={currency}
            storeConfig={storeConfig}
            deliverySettings={deliverySettings}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onBrowseCakes={() => handleNavigateTab("cakes")}
            onShowToast={showToast}
          />
        )}
      </main>

      <Footer
        storeConfig={storeConfig}
        onNavigateTab={handleNavigateTab}
        onOpenAdmin={() => navigate("/admin")}
        onShowToast={showToast}
      />

      <WhatsAppFloatingButton storeConfig={storeConfig} />

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />

      <CakeDetailModal
        cake={selectedCakeModal}
        currency={currency}
        storeConfig={storeConfig}
        onClose={() => setSelectedCakeModal(null)}
        onAddToCart={addToCart}
        isFavorite={
          selectedCakeModal ? favorites.includes(selectedCakeModal.id) : false
        }
        onToggleFavorite={toggleFavorite}
      />

      <FavoritesDrawer
        open={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        favoriteProducts={favoriteProducts}
        currency={currency}
        storeConfig={storeConfig}
        onRemoveFavorite={toggleFavorite}
        onSelectCake={(cake) => setSelectedCakeModal(cake)}
      />
    </StorefrontThemeProvider>
  );
}
