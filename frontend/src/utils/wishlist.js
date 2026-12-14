export const getWishlistItemKey = (item) => {
  if (item?.wishlistType === "food") {
    const restaurantName = item.restaurantName || item.restaurant || "";
    return `food:${restaurantName}:${item.id ?? item.name ?? ""}:${item.name ?? ""}`;
  }

  return `restaurant:${item?.id ?? item?.name ?? ""}`;
};
