import React, { useEffect } from "react";
import { ArrowLeft, Mail, Phone, Store, Briefcase, LifeBuoy } from "lucide-react";

/**
 * InfoPage - destination for the Footer's "For Restaurants" links, which were
 * dead `href="#"` anchors until the route table was added.
 *
 * Copy here is deliberately short and factual (no unverified claims). Replace
 * the `body` strings with real content when it is available.
 */

const INFO = {
  "restaurant-partner": {
    icon: Store,
    eyebrow: "For Restaurants",
    title: "Partner with OXRO",
    body: "Join the OXRO platform and put your restaurant in front of customers ordering online across your city. Share your menu, set your timings, and start receiving orders.",
    cta: "Talk to our team",
  },
  "business-solutions": {
    icon: Briefcase,
    eyebrow: "For Restaurants",
    title: "Business Solutions",
    body: "OXRO works with restaurants and food businesses on ordering, listings and delivery operations. Tell us what you need and we will get back to you.",
    cta: "Talk to our team",
  },
  support: {
    icon: LifeBuoy,
    eyebrow: "Help & Support",
    title: "Restaurant Support",
    body: "Already partnered with OXRO? Reach our support team for help with orders, listings, payouts or your restaurant account.",
    cta: "Contact support",
  },
};

export default function InfoPage({ page, onGoHome }) {
  const info = INFO[page] || INFO.support;
  const Icon = info.icon;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  return (
    <main className="min-h-screen w-full bg-white flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-xl text-center">
        {/* Back */}
        <button
          type="button"
          onClick={() => (onGoHome ? onGoHome() : window.history.back())}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0062E0] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>

        <div className="mx-auto mb-6 w-14 h-14 rounded-2xl bg-[#0062E0]/10 text-[#0062E0] flex items-center justify-center">
          <Icon className="w-7 h-7" />
        </div>

        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#0062E0] mb-3">
          {info.eyebrow}
        </p>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-black tracking-tight mb-4">
          {info.title}
        </h1>

        <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-8">
          {info.body}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="mailto:info@oxro.in"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0062E0] text-white text-sm font-semibold hover:bg-[#0052bd] transition-colors w-full sm:w-auto"
          >
            <Mail className="w-4 h-4" />
            {info.cta}
          </a>
          <a
            href="tel:+917358032895"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-gray-300 text-black text-sm font-semibold hover:border-[#0062E0] hover:text-[#0062E0] transition-colors w-full sm:w-auto"
          >
            <Phone className="w-4 h-4" />
            +91 73580 32895
          </a>
        </div>

        <button
          type="button"
          onClick={() => (onGoHome ? onGoHome() : window.history.back())}
          className="mt-8 text-sm font-semibold text-[#0062E0] hover:underline"
        >
          Browse restaurants
        </button>
      </div>
    </main>
  );
}
