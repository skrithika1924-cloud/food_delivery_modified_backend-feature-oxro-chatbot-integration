import {
  ROUTES,
  routeFromPath,
  pathFromView,
  stateFromRoute,
  normalizePath,
} from "./src/routes.js";

let fail = 0;
const check = (label, actual, expected) => {
  const ok = actual === expected;
  if (!ok) fail++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}  => ${actual}${ok ? "" : `  (expected ${expected})`}`);
};

console.log("--- round trip: path -> state -> path ---");
for (const path of Object.keys(ROUTES)) {
  const route = routeFromPath(path);
  const view = stateFromRoute(route);
  const back = pathFromView(view);
  // /home is a deliberate alias of / - it renders home but the canonical
  // pathname we derive afterwards is "/".
  const expected = path === "/home" ? "/" : path;
  check(path, back, expected);
}

console.log("\n--- normalisation ---");
check("normalize /privacy/", normalizePath("/privacy/"), "/privacy");
check("normalize /dineout//", normalizePath("/dineout//"), "/dineout");
check("normalize ''", normalizePath(""), "/");
check("normalize /terms?a=1", normalizePath("/terms?a=1"), "/terms");
check("normalize /offers#x", normalizePath("/offers#x"), "/offers");

console.log("\n--- unknown paths must resolve to 404 (no soft-404) ---");
check("routeFromPath(/totally-missing).page", routeFromPath("/totally-missing").page, "404");
check("routeFromPath(/index.html).page", routeFromPath("/index.html").page, "404");
check("routeFromPath(/admin/users).page", routeFromPath("/admin/users").page, "404");

console.log("\n--- /about-oxro must NOT be a client route (VPS serves it) ---");
check("ROUTES has /about-oxro", "/about-oxro" in ROUTES, false);

console.log("\n--- navigation always clears competing overlays ---");
const fromPrivacy = stateFromRoute(routeFromPath("/restaurants"));
check("from /terms -> /restaurants clears isTermsPageOpen", fromPrivacy.isTermsPageOpen, false);
check("from /terms -> /restaurants clears infoPage", fromPrivacy.infoPage, null);
check("from /terms -> /restaurants viewAllSection", fromPrivacy.viewAllSection, "delivery");

const fromInfo = stateFromRoute(routeFromPath("/about"));
check("from /support -> /about clears infoPage", fromInfo.infoPage, null);
check("from /support -> /about sets isAboutModalOpen", fromInfo.isAboutModalOpen, true);

const to404 = stateFromRoute(routeFromPath("/404"));
check("to /404 closes signup", to404.isSignupPageOpen, false);
check("to /404 clears detail views", to404.selectedMenuRestaurant, null);

console.log("\n--- privacy deep link carries section 13 ---");
check("stateFromRoute(/privacy).termsInitialSection", stateFromRoute(routeFromPath("/privacy")).termsInitialSection, 13);
check("stateFromRoute(/terms).termsInitialSection", stateFromRoute(routeFromPath("/terms")).termsInitialSection, 1);

console.log(fail === 0 ? "\nALL PASS" : `\n${fail} FAILED`);
process.exit(fail === 0 ? 0 : 1);
