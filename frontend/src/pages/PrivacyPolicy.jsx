import React from "react";
import { useNavigate } from "react-router-dom";
import TermsPage from "../components/TermsPage";

export function PrivacyPolicy({ onResetHomeState }) {
  const navigate = useNavigate();

  const handleGoHome = () => {
    onResetHomeState?.();
    navigate("/home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <TermsPage
      initialSectionId={13}
      onBack={() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          handleGoHome();
        }
      }}
      onGoHome={handleGoHome}
    />
  );
}

export default PrivacyPolicy;
