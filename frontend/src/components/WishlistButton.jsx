import React from "react";
import { Heart } from "lucide-react";
import { getWishlistItemKey } from "../utils/wishlist";

export default function WishlistButton({
  item,
  itemType = "food",
  restaurantName,
  wishlist = [],
  onToggleWishlist,
  buttonClassName = "",
  iconClassName = "h-4 w-4",
}) {
  const wishlistItem = {
    ...item,
    wishlistType: itemType,
    ...(itemType === "food" && restaurantName ? { restaurantName } : {}),
  };
  const itemKey = getWishlistItemKey(wishlistItem);
  const isSaved = wishlist.some(
    (savedItem) => getWishlistItemKey(savedItem) === itemKey,
  );

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggleWishlist?.(wishlistItem);
      }}
      className={buttonClassName}
      aria-label={
        isSaved
          ? `Remove ${item.name} from wishlist`
          : `Save ${item.name} to wishlist`
      }
      aria-pressed={isSaved}
      title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
    >
      <Heart
        className={`${iconClassName} transition-colors ${isSaved ? "fill-rose-500 text-rose-500" : "text-white"}`}
      />
    </button>
  );
}
