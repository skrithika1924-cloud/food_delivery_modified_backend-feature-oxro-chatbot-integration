import React from "react";
import SignupPage from "../components/SignupPage";
import WalletPage from "../components/WalletPage";
import FoodCategoryPage from "../components/FoodCategoryPage";
import RestaurantDetailPage from "../components/RestaurantDetailPage";
import DineoutDetailPage from "../components/DineoutDetailPage";
import AllDeliveryPage from "../components/AllDeliveryPage";
import HotOffersPage from "../components/HotOffersPage";
import HeroSection from "../components/HeroSection";
import CategoryBar from "../components/CategoryBar";
import RestaurantGrid from "../components/RestaurantGrid";
import DineoutSection from "../components/DineoutSection";
import AppDownloadSection from "../components/AppDownloadSection";
import FoodBackgroundAnimation from "../components/FoodBackgroundAnimation";
import { ALL_30_CATEGORIES } from "../data/categoriesData";

export function Home({
  user,
  setUser,
  showToast,
  activeTab,
  setActiveTab,
  activeService,
  handleSelectService,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedLocation,
  locationDetails,
  restaurants,
  isRestaurantsLoading,
  wishlist,
  toggleWishlist,
  cartItems,
  handleAddToCart,
  handleUpdateQuantity,
  appliedCoupon,
  setAppliedCoupon,
  isSignupPageOpen,
  setIsSignupPageOpen,
  selectedFoodCategory,
  setSelectedFoodCategory,
  selectedMenuRestaurant,
  setSelectedMenuRestaurant,
  selectedDineoutRestaurant,
  setSelectedDineoutRestaurant,
  viewAllSection,
  setViewAllSection,
  setIsAllCategoriesOpen,
  setIsCartOpen,
  setIsLocationModalOpen,
  handleOpenAuthModal,
  onOpenDineout,
}) {
  if (isSignupPageOpen) {
    return (
      <SignupPage
        onSignupSuccess={(newUser) => {
          setUser(newUser);
          setIsSignupPageOpen(false);
          showToast(`🎉 Welcome to Oxro, ${newUser.name}!`);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onSwitchToLogin={() => {
          setIsSignupPageOpen(false);
          handleOpenAuthModal("login");
        }}
        onBackToHome={() => {
          setIsSignupPageOpen(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  if (activeTab === "wallet") {
    return (
      <WalletPage
        user={user}
        onOpenAuthModal={() => handleOpenAuthModal("login")}
        onNavigateToHome={() => {
          setActiveTab("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  if (selectedFoodCategory) {
    return (
      <FoodCategoryPage
        category={selectedFoodCategory}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onBack={() => {
          setSelectedFoodCategory(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectCategory={(cat) => {
          setSelectedFoodCategory(cat);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        allCategories={ALL_30_CATEGORIES}
      />
    );
  }

  if (selectedMenuRestaurant) {
    return (
      <RestaurantDetailPage
        restaurant={selectedMenuRestaurant}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onBack={() => {
          setSelectedMenuRestaurant(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        selectedLocation={selectedLocation}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={(c) => {
          setAppliedCoupon(c);
          showToast(`🎉 Coupon ${c.code} applied! Saved ₹${c.discountAmount}`);
        }}
        onRemoveCoupon={() => {
          setAppliedCoupon(null);
          showToast("Coupon removed");
        }}
      />
    );
  }

  if (selectedDineoutRestaurant) {
    return (
      <DineoutDetailPage
        restaurant={selectedDineoutRestaurant}
        onBack={() => {
          setSelectedDineoutRestaurant(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onBookTableSuccess={(resName) =>
          showToast(`🎉 Table confirmed at ${resName}! Check SMS for details.`)
        }
      />
    );
  }

  if (viewAllSection === "delivery") {
    return (
      <AllDeliveryPage
        restaurants={restaurants}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onBack={() => {
          setViewAllSection(null);
          setActiveTab("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenMenu={(res) => {
          setSelectedMenuRestaurant(res);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        selectedLocation={selectedLocation}
        locationDetails={locationDetails}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />
    );
  }

  if (viewAllSection === "offers") {
    return (
      <HotOffersPage
        restaurants={restaurants}
        onBack={() => {
          setViewAllSection(null);
          setActiveTab("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenMenu={(res) => setSelectedMenuRestaurant(res)}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        selectedLocation={selectedLocation}
        locationDetails={locationDetails}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />
    );
  }

  return (
    <div className="relative bg-white overflow-hidden">
      <FoodBackgroundAnimation />

      <div className="relative z-10">
        <HeroSection
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedLocation={selectedLocation}
          onOpenLocationModal={() => setIsLocationModalOpen(true)}
          onSelectService={handleSelectService}
          activeService={activeService}
        />

        <CategoryBar
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onSelectCategory={(cat) => {
            setSelectedFoodCategory(cat);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenAllCategories={() => setIsAllCategoriesOpen(true)}
          onOpenOffers={() => handleSelectService("offers")}
        />

        <div id="food-section">
          <RestaurantGrid
            restaurants={restaurants}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            isLoading={isRestaurantsLoading}
            onOpenMenu={(res) => {
              setSelectedMenuRestaurant(res);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onAddToCart={handleAddToCart}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedLocation={selectedLocation}
            locationDetails={locationDetails}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onViewAll={() => {
              setViewAllSection("delivery");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>

        <div id="dineout-section">
          <DineoutSection
            onSelectRestaurant={(res) => {
              setSelectedDineoutRestaurant(res);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBookTableSuccess={(resName) =>
              showToast(`Table confirmed at ${resName}! Check SMS for details.`)
            }
            onViewAll={() => {
              if (onOpenDineout) {
                onOpenDineout();
              } else {
                setViewAllSection("dineout");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          />
        </div>

        <AppDownloadSection />
      </div>
    </div>
  );
}

export default Home;
