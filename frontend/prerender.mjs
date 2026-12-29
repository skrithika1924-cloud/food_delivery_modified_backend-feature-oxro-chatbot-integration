/**
 * OXRO prerender.
 *
 * The site is a client-rendered SPA, so every URL used to serve the same HTML
 * shell. That makes pages shareable but invisible to Google as distinct pages.
 *
 * This script renders each route in headless Chrome against a local copy of
 * `dist/`, then writes the resulting HTML back out so each URL can be served
 * its own document (unique <title>, description, canonical, og:*, plus the
 * fully rendered body).
 *
 * Output: dist/prerender/<slug>.html  (+ manifest.json)
 *
 * Run:  npm run prerender
 * Requires: Google Chrome installed locally + `puppeteer-core` (both present).
 */

import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const OUT = path.join(DIST, "prerender");

const CHROME = process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

/** Per-route SEO metadata. Titles are kept short; descriptions ~150 chars. */
const ROUTES = {
  "/": {
    slug: "home",
    title: "OXRO | Order Food Online - Delivery & Dineout",
    description:
      "Order food online from local restaurants, or book a table for dineout. Fast delivery, live order tracking and exclusive offers on OXRO.",
  },
  "/home": {
    slug: "home",
    title: "OXRO | Order Food Online - Delivery & Dineout",
    description:
      "Order food online from local restaurants, or book a table for dineout. Fast delivery, live order tracking and exclusive offers on OXRO.",
  },
  "/restaurants": {
    slug: "restaurants",
    title: "Restaurants - Order Food Delivery Online | OXRO",
    description:
      "Browse restaurants near you and order food delivery online. Cuisines, ratings, delivery time and offers - all in one place on OXRO.",
  },
  "/dineout": {
    slug: "dineout",
    title: "Dineout - Reserve a Table at Restaurants | OXRO",
    description:
      "Discover dineout restaurants and reserve a table. Compare menus, ambience and offers, then book your table online with OXRO.",
  },
  "/offers": {
    slug: "offers",
    title: "Offers & Deals - Save on Food Ordering | OXRO",
    description:
      "Find the latest food delivery offers and dineout deals on OXRO. Save on your favourite restaurants with live discounts and coupons.",
  },
  "/cuisines": {
    slug: "cuisines",
    title: "Cuisines - Explore Regional & Global Food | OXRO",
    description:
      "Explore every cuisine available on OXRO - from biryani and dosa to Chinese, pizza and desserts. Find restaurants by what you crave.",
  },
  "/about": {
    slug: "about",
    title: "About OXRO - Food Delivery & Dineout Platform",
    description:
      "Learn about OXRO: how we connect hungry customers with local restaurants through simple, reliable online ordering and table booking.",
  },
  "/foundation": {
    slug: "foundation",
    title: "OXRO Foundation - Community Food Initiative",
    description:
      "The OXRO Foundation works to reduce food waste and support community food initiatives. Learn about the work and how to get involved.",
  },
  "/terms": {
    slug: "terms",
    title: "Terms & Conditions | OXRO",
    description:
      "Read the OXRO terms and conditions covering accounts, orders, payments, delivery, cancellations and refunds.",
  },
  "/privacy": {
    slug: "privacy",
    title: "Privacy Policy | OXRO",
    description:
      "Read the OXRO privacy policy: what data we collect, how we use it, who we share it with and the choices available to you.",
  },
  "/wallet": {
    slug: "wallet",
    title: "OXRO Wallet - Top Up & Track Your Balance",
    description:
      "Manage your OXRO Wallet balance, add money and track spending across orders in one place.",
  },
  "/restaurant-partner": {
    slug: "restaurant-partner",
    title: "Partner with OXRO - List Your Restaurant",
    description:
      "Join OXRO as a restaurant partner. Reach more customers, manage your menu and start receiving online orders across your city.",
  },
  "/business-solutions": {
    slug: "business-solutions",
    title: "Business Solutions for Restaurants | OXRO",
    description:
      "OXRO works with restaurants and food businesses on ordering, listings and delivery operations. Tell us what you need.",
  },
  "/support": {
    slug: "support",
    title: "Restaurant Support | OXRO",
    description:
      "Get help with your OXRO restaurant account - orders, listings, payouts and more. Reach our support team.",
  },
  "/404": {
    slug: "404",
    title: "Page Not Found | OXRO",
    description: "The page you are looking for does not exist on OXRO.",
  },
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

/** Tiny static server: serves dist/, falls back to index.html for routes. */
function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(req.url.split("?")[0]);
      const rel = urlPath === "/" ? "/index.html" : urlPath;
      const filePath = path.join(DIST, rel);

      // Guard against path traversal.
      if (!filePath.startsWith(DIST)) {
        res.writeHead(403).end("forbidden");
        return;
      }

      let target = filePath;
      if (!existsSync(target)) {
        // SPA fallback - same behaviour CloudFront gives us today.
        target = path.join(DIST, "index.html");
      }
      const ext = path.extname(target).toLowerCase();
      const body = await readFile(target);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(body);
    } catch (err) {
      res.writeHead(500).end(String(err));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function setMeta(page, meta, url) {
  return page.evaluate(
    ({ title, description, url }) => {
      document.title = title;

      const upsert = (selector, tag, attrs) => {
        let el = document.querySelector(selector);
        if (!el) {
          el = document.createElement(tag);
          document.head.appendChild(el);
        }
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        return el;
      };

      upsert('meta[name="description"]', "meta", {
        name: "description",
        content: description,
      });
      upsert('link[rel="canonical"]', "link", {
        rel: "canonical",
        href: url,
      });
      upsert('meta[property="og:title"]', "meta", {
        property: "og:title",
        content: title,
      });
      upsert('meta[property="og:description"]', "meta", {
        property: "og:description",
        content: description,
      });
      upsert('meta[property="og:url"]', "meta", {
        property: "og:url",
        content: url,
      });
      upsert('meta[name="twitter:title"]', "meta", {
        name: "twitter:title",
        content: title,
      });
      upsert('meta[name="twitter:description"]', "meta", {
        name: "twitter:description",
        content: description,
      });
    },
    { title: meta.title, description: meta.description, url },
  );
}

async function main() {
  if (!existsSync(DIST)) {
    throw new Error("dist/ missing - run `npm run build` first.");
  }
  if (!existsSync(CHROME)) {
    throw new Error(`Chrome not found at ${CHROME}. Set CHROME_PATH.`);
  }

  await mkdir(OUT, { recursive: true });
  const { server, port } = await startServer();
  const base = `http://127.0.0.1:${port}`;

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const manifest = [];
  let failed = 0;

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    for (const [route, meta] of Object.entries(ROUTES)) {
      const url = `https://oxro.in${route}`;
      try {
        await page.goto(`${base}${route}`, {
          waitUntil: "networkidle2",
          timeout: 30000,
        });
        // Let the app settle (fonts, layout, async state).
        await new Promise((r) => setTimeout(r, 600));

        await setMeta(page, meta, url);
        const html = await page.content();

        const file = path.join(OUT, `${meta.slug}.html`);
        await writeFile(file, html, "utf8");

        const bytes = Buffer.byteLength(html, "utf8");
        manifest.push({
          route,
          slug: meta.slug,
          title: meta.title,
          bytes,
        });
        console.log(
          `  ok   ${route.padEnd(24)} ${String(bytes).padStart(7)} bytes  -> ${meta.slug}.html`,
        );
      } catch (err) {
        failed++;
        console.error(`  FAIL ${route}: ${err.message}`);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  await writeFile(
    path.join(OUT, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf8",
  );

  console.log(
    `\n${manifest.length} pages prerendered, ${failed} failed -> ${OUT}`,
  );
  if (failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
