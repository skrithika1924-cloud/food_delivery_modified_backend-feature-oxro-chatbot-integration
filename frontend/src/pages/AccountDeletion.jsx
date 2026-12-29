import React from "react";
import { useNavigate } from "react-router-dom";
import AccountDeletionPage from "../components/AccountDeletionPage";

export function AccountDeletion({ onResetHomeState }) {
  const navigate = useNavigate();

  const handleGoHome = () => {
    onResetHomeState?.();
    navigate("/home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AccountDeletionPage
      onBack={() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          handleGoHome();
        }
      }}
      onGoHome={handleGoHome}
      onOpenPrivacyPolicy={() => {
        navigate("/privacy-policy");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );
}

export default AccountDeletion;
