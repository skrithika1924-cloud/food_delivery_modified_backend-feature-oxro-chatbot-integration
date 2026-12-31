import React from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Home from "../pages/Home";
import Dineout from "../pages/Dineout";
import Account from "../pages/Account";
import About from "../pages/About";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import AccountDeletion from "../pages/AccountDeletion";
import TermsPage from "../components/TermsPage";
import NotFoundPage from "../components/NotFoundPage";

export function AppRoutes({
  homeProps,
  dineoutProps,
  accountProps,
  onResetHomeState,
  onOpenOffers,
  onSearchFoodFrom404,
}) {
  const navigate = useNavigate();

  const goHome = () => {
    onResetHomeState?.();
    navigate("/home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const notFoundElement = (
    <NotFoundPage
      onGoHome={goHome}
      onBack={() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          goHome();
        }
      }}
      onSearchFood={(query) => {
        onSearchFoodFrom404?.(query);
        navigate("/home");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<Home {...homeProps} />} />
      <Route path="/dineout" element={<Dineout {...dineoutProps} />} />
      <Route path="/account" element={<Account {...accountProps} />} />
      <Route
        path="/about"
        element={
          <About
            onResetHomeState={onResetHomeState}
            onOpenOffers={onOpenOffers}
          />
        }
      />
      <Route
        path="/privacy-policy"
        element={<PrivacyPolicy onResetHomeState={onResetHomeState} />}
      />
      <Route
        path="/privacy"
        element={<Navigate to="/privacy-policy" replace />}
      />
      <Route
        path="/account-deletion"
        element={<AccountDeletion onResetHomeState={onResetHomeState} />}
      />
      <Route
        path="/terms"
        element={
          <TermsPage
            initialSectionId={1}
            onBack={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                goHome();
              }
            }}
            onGoHome={goHome}
          />
        }
      />
      <Route path="/404" element={notFoundElement} />
      <Route path="*" element={notFoundElement} />
    </Routes>
  );
}

export default AppRoutes;
