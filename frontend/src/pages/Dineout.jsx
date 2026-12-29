import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AllDineoutPage from "../components/AllDineoutPage";
import DineoutDetailPage from "../components/DineoutDetailPage";

export function Dineout({
  selectedDineoutRestaurant,
  setSelectedDineoutRestaurant,
  showToast,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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

  return (
    <AllDineoutPage
      onBack={() => {
        navigate("/home");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      onSelectRestaurant={(res) => {
        setSelectedDineoutRestaurant(res);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      onBookTableSuccess={(resName) =>
        showToast(`🎉 Table confirmed at ${resName}! Check SMS for details.`)
      }
    />
  );
}

export default Dineout;
