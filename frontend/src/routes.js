/**
 * OXRO client-side route table.
 *
 * Deliberately NOT react-router: App.jsx already owns all view state, so we
 * keep one source of truth and mirror it onto the URL.
 *
 *   view state -> pathname   via pathFromView()   (one useEffect in App.jsx)
 *   pathname -> view state   via routeFromPath()  (initial load + popstate)
 *
 * Only paths listed here are reachable. Anything else resolves to /404, which
 * stops the app from silently rendering the home page for every unknown URL
 * (a soft-404, which Google dislikes).
 */

export const ROUTES = {
  "/": { page: "home" },
  "/home": { page: "home" },
  "/restaurants": { page: "restaurants" },
  "/dineout": { page: "dineout" },
  "/offers": { page: "offers" },
  "/cuisines": { page: "cuisines" },
  "/about": { page: "about" },
  "/foundation": { page: "foundation" },
  "/terms": { page: "terms", section: 1 },
  "/privacy": { page: "terms", section: 13 },
  "/wallet": { page: "wallet" },
  "/restaurant-partner": { page: "info", info: "restaurant-partner" },
  "/business-solutions": { page: "info", info: "business-solutions" },
  "/support": { page: "info", info: "support" },
  "/404": { page: "404" },
};

/**
 * NOTE: /about-oxro/ is intentionally absent. It is a separate server-rendered
 * HTML page served by the VPS (23 KB, its own <title>), not an SPA route.
 */

/** Strip query, hash and trailing slashes so "/privacy/" === "/privacy". */
export function normalizePath(pathname) {
  const raw = String(pathname || "/").split("?")[0].split("#")[0];
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** pathname -> route descriptor. Unknown paths fall through to /404. */
export function routeFromPath(pathname) {
  const path = normalizePath(pathname);
  const match = ROUTES[path];
  return match ? { path, ...match } : { path: "/404", page: "404" };
}

/**
 * Derive the canonical pathname for the current view state.
 *
 * The order mirrors the render cascade in App.jsx so the URL always describes
 * what is actually on screen. Views that are transient overlays (cart,
 * checkout, auth, restaurant detail) are intentionally not routed — they sit
 * on top of a routed page.
 */
export function pathFromView(view) {
  const {
    isNotFoundPageOpen,
    infoPage,
    isTermsPageOpen,
    termsInitialSection,
    isAboutModalOpen,
    isFoundationModalOpen,
    isAllCategoriesOpen,
    viewAllSection,
    activeTab,
  } = view;

  if (isNotFoundPageOpen) return "/404";
  if (infoPage) return `/${infoPage}`;
  if (isTermsPageOpen) return termsInitialSection === 13 ? "/privacy" : "/terms";
  if (isAboutModalOpen) return "/about";
  if (isFoundationModalOpen) return "/foundation";
  if (isAllCategoriesOpen) return "/cuisines";
  if (viewAllSection === "delivery") return "/restaurants";
  if (viewAllSection === "dineout") return "/dineout";
  if (viewAllSection === "offers") return "/offers";
  if (activeTab === "wallet") return "/wallet";
  return "/";
}

/**
 * Route descriptor -> the complete view-state patch needed to render it.
 *
 * Returns a FULL patch (not a partial one): navigating by URL always resets
 * transient overlays and detail views, so a deep link can never land on a
 * half-open modal left over from the previous screen.
 *
 * Used for both the initial state and every popstate (back/forward).
 */
export function stateFromRoute(route) {
  const { page, section, info } = route;

  const patch = {
    isNotFoundPageOpen: page === "404",
    infoPage: page === "info" ? info || null : null,
    isTermsPageOpen: page === "terms",
    termsInitialSection: page === "terms" ? section || 1 : null,
    isAboutModalOpen: page === "about",
    isFoundationModalOpen: page === "foundation",
    isAllCategoriesOpen: page === "cuisines",
    isSignupPageOpen: false,
    // transient detail views always clear on navigation
    selectedFoodCategory: null,
    selectedMenuRestaurant: null,
    selectedDineoutRestaurant: null,
    viewAllSection: null,
    activeTab: "home",
  };

  if (page === "restaurants") {
    patch.activeTab = "food";
    patch.viewAllSection = "delivery";
  } else if (page === "dineout") {
    patch.activeTab = "dineout";
    patch.viewAllSection = "dineout";
  } else if (page === "offers") {
    patch.activeTab = "offers";
    patch.viewAllSection = "offers";
  } else if (page === "wallet") {
    patch.activeTab = "wallet";
  }

  return patch;
}
