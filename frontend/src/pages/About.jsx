import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Utensils,
  Soup,
  Ticket,
  Clock,
  ShieldCheck,
  Heart,
  Award,
  Sparkles,
  CheckCircle2,
  MapPin,
  Wallet,
} from "lucide-react";
import Logo from "../components/Logo";
import { FoodBackgroundAnimation } from "../components/FoodBackgroundAnimation";

const QUICK_STATS = [
  {
    icon: Clock,
    value: "30-Min",
    label: "Delivery promise",
    tint: "from-[#0A2540] to-[#1E3A8A]",
  },
  {
    icon: Heart,
    value: "₹0",
    label: "Dineout booking fee",
    tint: "from-rose-500 to-pink-600",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Audit-checked kitchens",
    tint: "from-emerald-500 to-teal-600",
  },
  {
    icon: Award,
    value: "1+1",
    label: "Offers on food & drinks",
    tint: "from-amber-500 to-yellow-500",
  },
];

const PILLARS = [
  {
    icon: Clock,
    title: "30-Min Delivery",
    text: "Hyperlocal courier routing with live temperature-controlled packing, so every order reaches you hot and fresh.",
    tint: "from-[#0A2540] to-[#1E3A8A]",
  },
  {
    icon: ShieldCheck,
    title: "Hygiene First",
    text: "Every kitchen is audited for certified food preparation standards before it can serve a single OXRO order.",
    tint: "from-emerald-500 to-teal-600",
  },
  {
    icon: Heart,
    title: "Zero-Fee Dineout",
    text: "Reserve premium lounge and terrace tables at ₹0 booking charge and unlock exclusive dining offers.",
    tint: "from-rose-500 to-red-500",
  },
  {
    icon: Award,
    title: "Member Privileges",
    text: "Flat discounts, chef surprises, and 1+1 offers on food and drinks, built right into your everyday orders.",
    tint: "from-amber-500 to-yellow-500",
  },
];

const EXPERIENCES = [
  {
    icon: Utensils,
    title: "Food Delivery",
    text: "From late-night biryani to artisanal pizza — order from the best restaurants around you and track it live to your door.",
    cta: "Order Food",
    tint: "from-[#0A2540] to-[#1E3A8A]",
    action: "home",
  },
  {
    icon: Soup,
    title: "Dineout",
    text: "Book a scenic rooftop table or a cosy corner for two, with zero booking fee and special offers on your bill.",
    cta: "Reserve a Table",
    tint: "from-rose-500 to-pink-600",
    action: "dineout",
  },
  {
    icon: Ticket,
    title: "Offers & Wallet",
    text: "Flash deals, combo discounts and a digital wallet that keeps every rupee working harder for your next meal.",
    cta: "Explore Offers",
    tint: "from-amber-500 to-yellow-500",
    action: "offers",
  },
];

const STORY_POINTS = [
  "Delicious food, wherever you are — delivered fast and packed with care.",
  "Every kitchen is audit-checked for hygiene and food safety.",
  "Premium dine-in tables at ₹0 booking charge.",
  "One simple app for delivery, dineout, offers and rewards.",
];

export function About({ onResetHomeState, onOpenOffers }) {
  const navigate = useNavigate();

  const handleGoHome = () => {
    onResetHomeState?.();
    navigate("/home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      handleGoHome();
    }
  };

  const handleGoDineout = () => {
    onResetHomeState?.();
    navigate("/dineout");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoOffers = () => {
    if (onOpenOffers) {
      onOpenOffers();
      return;
    }
    handleGoHome();
  };

  const handleExperience = (action) => {
    if (action === "dineout") return handleGoDineout();
    if (action === "offers") return handleGoOffers();
    return handleGoHome();
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden animate-fade-in pb-24">
      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-36 lg:pb-24 hero-gradient text-white w-full">
        {/* Ambient decorations matching the home hero */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] bg-[#1E3A8A]/25 rounded-full blur-[100px] sm:blur-[120px]" />
          <div className="absolute top-1/2 -left-40 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#1D4ED8]/30 rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute top-24 left-[8%] w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500/80 blur-[0.5px] rotate-45 animate-float opacity-70" />
          <div className="absolute top-48 left-[45%] w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-red-500/90 shadow-md animate-float-slow opacity-80" />
          <div className="absolute top-16 right-[25%] sm:right-[35%] w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-600/70 rotate-12 animate-float opacity-65" />
          <div className="absolute bottom-20 left-[25%] sm:left-[30%] w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-400/70 animate-pulse-subtle opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <button
            type="button"
            onClick={handleBack}
            className="mb-6 sm:mb-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/25 transition-all cursor-pointer active:scale-95 shadow-sm"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: headline */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
                </span>
                <span>ABOUT OXRO</span>
              </div>

              <h1 className="text-3xl xs:text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.1] text-white font-display drop-shadow-md">
                Crave It. <br />
                Tap It. <span className="text-[#93C5FD]">Love It.</span>
              </h1>

              <p className="text-xs xs:text-sm sm:text-lg lg:text-xl text-white/95 max-w-xl font-medium leading-relaxed drop-shadow-sm">
                OXRO connects you to the best cloud kitchens, gourmet
                dine-in restaurants, and exclusive dining deals — delivered hot
                to your door or reserved at your favourite table.
              </p>

              {/* Primary CTAs */}
              <div className="pt-1 flex flex-col xs:flex-row items-stretch xs:items-center gap-3">
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#0A2540] px-6 py-3.5 text-sm sm:text-base font-black shadow-xl hover:bg-blue-50 hover:-translate-y-0.5 transition-all cursor-pointer active:scale-95"
                >
                  <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
                  Order Food Online
                </button>
                <button
                  type="button"
                  onClick={handleGoDineout}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-md text-white px-6 py-3.5 text-sm sm:text-base font-black hover:bg-white/25 hover:-translate-y-0.5 transition-all cursor-pointer active:scale-95"
                >
                  <Soup className="w-4 h-4 sm:w-5 sm:h-5" />
                  Explore Dineout
                </button>
              </div>

              {/* Trust chips */}
              <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-white">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                  30-Min Delivery
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                  Hygiene First
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                  Zero-Fee Dineout
                </span>
              </div>
            </div>

            {/* Right: brand card */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="absolute inset-0 m-auto w-56 sm:w-72 h-56 sm:h-72 rounded-full bg-[#1D4ED8]/35 blur-3xl pointer-events-none" />

              <div className="relative w-full max-w-[340px] sm:max-w-sm bg-white rounded-[32px] p-6 sm:p-7 shadow-2xl border border-white/40 text-gray-900">
                <div className="flex flex-col items-center text-center">
                  <Logo size="lg" />
                  <span className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-gray-900 font-display lowercase">
                    oxro
                  </span>
                  <span className="text-[10px] sm:text-xs uppercase font-bold tracking-widest text-[#1E3A8A] mt-1">
                    Always Fast • Always Hot
                  </span>
                </div>

                <div className="mt-5 pt-5 border-t border-gray-100 grid grid-cols-2 gap-2.5">
                  {QUICK_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl bg-blue-50/70 border border-blue-100/70 p-3 text-left"
                    >
                      <div
                        className={`w-8 h-8 rounded-xl bg-gradient-to-br ${stat.tint} text-white flex items-center justify-center shadow-sm mb-2`}
                      >
                        <stat.icon className="w-4 h-4" />
                      </div>
                      <div className="text-lg font-black text-gray-900 leading-none">
                        {stat.value}
                      </div>
                      <div className="text-[10px] sm:text-[11px] font-semibold text-gray-500 mt-1 leading-snug">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== BODY ===================== */}
      <div className="relative">
        <FoodBackgroundAnimation />

        <div className="relative z-10">
          {/* WHY OXRO */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Why OXRO
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900 font-display">
                Built for the way you <span className="text-[#1E3A8A]">eat</span>
              </h2>
              <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
                Four promises we keep on every order — whether it&apos;s a
                quick lunch at your desk or a celebration dinner out.
              </p>
            </div>

            <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="group bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 text-left"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${pillar.tint} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform mb-4`}
                  >
                    <pillar.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* OUR STORY */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
            <div className="bg-[#FDFBF9] rounded-[32px] border border-gray-100 shadow-card overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch">
                {/* Copy */}
                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 text-left">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-100 text-[#1E3A8A] text-[11px] font-black uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5" />
                    Our Story
                  </span>
                  <h2 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight text-gray-900 font-display leading-[1.15]">
                    Food, delivered <span className="text-[#1E3A8A]">with care.</span>
                  </h2>
                  <div className="mt-4 space-y-3 text-sm sm:text-base text-gray-600 leading-relaxed font-medium">
                    <p>
                      Founded with a passion for great taste, OXRO empowers
                      diners to enjoy delicious food wherever they are. Whether
                      you crave a late-night biryani, artisanal pizza, or a
                      scenic rooftop table reservation, we have got you covered.
                    </p>
                    <p>
                      From your favourite neighbourhood kitchens to premium
                      dine-in restaurants, OXRO brings delivery, dineout and
                      exclusive member offers into one simple app — built for
                      the way India eats.
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {STORY_POINTS.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-gray-800"
                      >
                        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Visual */}
                <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1E40AF] p-6 sm:p-10 flex flex-col justify-center text-white min-h-[260px]">
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#1D4ED8]/40 blur-3xl" />
                    <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-amber-400/20 blur-3xl" />
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
                  </div>
                  <div className="relative z-10 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      What we bring to your table
                    </div>
                    <div className="space-y-2.5">
                      {[
                        { icon: Utensils, label: "Hot, dependable food delivery" },
                        { icon: Soup, label: "Zero-fee dineout reservations" },
                        { icon: Ticket, label: "Deals, combos & 1+1 offers" },
                        { icon: Wallet, label: "A wallet that rewards every order" },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm px-3.5 py-2.5"
                        >
                          <span className="w-8 h-8 rounded-xl bg-white text-[#0A2540] flex items-center justify-center shrink-0 shadow-sm">
                            <item.icon className="w-4 h-4" />
                          </span>
                          <span className="text-xs sm:text-sm font-bold">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* EXPERIENCES */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                One App, Every Craving
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900 font-display">
                Three ways to enjoy <span className="text-[#1E3A8A]">OXRO</span>
              </h2>
            </div>

            <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {EXPERIENCES.map((exp) => (
                <div
                  key={exp.title}
                  className="flex flex-col bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 text-left"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${exp.tint} text-white flex items-center justify-center shadow-md mb-4`}
                  >
                    <exp.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">
                    {exp.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-gray-600 leading-relaxed font-medium flex-1">
                    {exp.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleExperience(exp.action)}
                    className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#0A2540] hover:bg-[#1E3A8A] text-white px-4 py-2.5 text-xs sm:text-sm font-black transition-all cursor-pointer active:scale-95"
                  >
                    {exp.cta}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* CTA BAND */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
            <div className="p-6 sm:p-10 lg:p-12 rounded-[32px] bg-gradient-to-br from-[#0A2540] via-[#1E3A8A] to-[#1E40AF] relative overflow-hidden shadow-2xl border border-white/20 text-center">
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-20 -right-20 w-60 sm:w-80 h-60 sm:h-80 bg-[#1E3A8A]/30 rounded-full blur-3xl animate-pulse-subtle" />
                <div className="absolute -bottom-24 -left-20 w-60 sm:w-80 h-60 sm:h-80 bg-[#1D4ED8]/35 rounded-full blur-3xl" />
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
              </div>

              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <h2 className="text-2xl sm:text-4xl font-black text-white font-display tracking-tight leading-[1.15]">
                  Hungry already?
                  <span className="block text-[#93C5FD]">
                    Your next favourite meal is a tap away.
                  </span>
                </h2>
                <p className="text-white/95 text-xs sm:text-base font-medium leading-relaxed">
                  Order from the best restaurants near you, or book a table with
                  zero booking fee — all inside the OXRO app.
                </p>
                <div className="pt-2 flex flex-col xs:flex-row items-stretch xs:items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#0A2540] px-6 py-3.5 text-sm sm:text-base font-black shadow-xl hover:bg-blue-50 hover:-translate-y-0.5 transition-all cursor-pointer active:scale-95"
                  >
                    <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
                    Order Food Now
                  </button>
                  <button
                    type="button"
                    onClick={handleGoDineout}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-md text-white px-6 py-3.5 text-sm sm:text-base font-black hover:bg-white/25 hover:-translate-y-0.5 transition-all cursor-pointer active:scale-95"
                  >
                    <Soup className="w-4 h-4 sm:w-5 sm:h-5" />
                    Book a Table
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default About;
