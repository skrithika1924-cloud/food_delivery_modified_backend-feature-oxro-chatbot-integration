import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Search,
  Building,
  Mail,
  MapPin,
  Globe,
  Printer,
  FileText,
  ShoppingBag,
  CreditCard,
  RotateCcw,
  Sparkles,
  Truck,
  Tag,
  Lock,
  Scale,
  Award,
  Clock,
  Landmark,
  Headset,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  X,
  ExternalLink,
  ShieldAlert,
  Info,
  Check,
  HeartHandshake
} from 'lucide-react';

export const CATEGORY_TABS = [
  { id: 'all', label: 'All Sections', icon: FileText, count: 22 },
  { id: 'orders', label: 'Orders & Delivery', icon: ShoppingBag, sectionIds: [1, 2, 3, 5, 10, 11] },
  { id: 'payments', label: 'Payments & Refunds', icon: CreditCard, sectionIds: [6, 7, 8] },
  { id: 'safety', label: 'Safety & Hygiene', icon: ShieldCheck, sectionIds: [4, 9, 12, 13] },
  { id: 'legal', label: 'Legal & Grievance', icon: Scale, sectionIds: [14, 15, 16, 17, 18, 19, 20, 21, 22] }
];

export const TERMS_SECTIONS = [
  {
    id: 1,
    title: '1. Introduction',
    shortTitle: 'Introduction',
    category: 'Overview',
    icon: FileText,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          Welcome to <strong className="text-gray-900 font-bold">OXRO</strong>. These Terms &amp; Conditions govern the use of the OXRO mobile application, web ordering portal, payments platform, food delivery services, and all associated digital products operated by <strong className="text-gray-900 font-bold">OXRO Private Limited, India</strong>.
        </p>
        <p className="text-gray-700 leading-relaxed">
          By creating an account, browsing our restaurant network, or confirming a food order, you legally agree to these Terms of Service, our Privacy Policy, and any supplemental operational policies published on our platform.
        </p>
        <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-blue-950 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
          <span>If you do not agree with any provision of these terms, please discontinue using the OXRO application and services immediately.</span>
        </div>
      </div>
    )
  },
  {
    id: 2,
    title: '2. User Eligibility and Accounts',
    shortTitle: 'User Accounts',
    category: 'Accounts',
    icon: Lock,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          To place orders on OXRO, users must be at least 18 years old or access the platform under the supervision of a parent or legal guardian. Users must provide accurate, current, and complete registration details, including a valid phone number and delivery address.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Customers are solely responsible for maintaining the confidentiality of their credentials and one-time passwords (OTP). Any activity conducted through your authenticated phone number or account credentials is deemed authorized by you.
        </p>
      </div>
    )
  },
  {
    id: 3,
    title: '3. OXRO Platform Services',
    shortTitle: 'Platform Services',
    category: 'Platform',
    icon: ShoppingBag,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          OXRO operates as a premier digital marketplace connecting consumers with independent restaurant partners, certified cloud kitchens, and independent logistics delivery partners across supported Indian pin codes.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Service availability, dish offerings, pricing, promotional discounts, and delivery preparation estimates vary by location, kitchen hours, and weather or traffic conditions.
        </p>
      </div>
    )
  },
  {
    id: 4,
    title: '4. Restaurant Responsibilities & Food Safety',
    shortTitle: 'Restaurant & FSSAI',
    category: 'Safety',
    icon: ShieldCheck,
    highlightBadge: 'FSSAI Standards',
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          All participating kitchen partners are legally obligated to hold valid <strong className="text-gray-900 font-bold">FSSAI registrations or licenses</strong> and adhere to statutory standards of food hygiene, clean preparation, safe packaging, and allergen disclosure.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-1">
            <span className="font-extrabold text-gray-900 block flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" /> Kitchen Preparation
            </span>
            <span className="text-gray-600">Restaurants control item ingredients, taste, freshness, and packaging tamper-evident seals.</span>
          </div>
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-1">
            <span className="font-extrabold text-gray-900 block flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" /> Tamper-Proof Seals
            </span>
            <span className="text-gray-600">Delivery partners do not open, alter, or inspect prepared food containers in transit.</span>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 5,
    title: '5. Orders and Confirmation',
    shortTitle: 'Orders & Confirmation',
    category: 'Orders',
    icon: ShoppingBag,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          Orders submitted through OXRO constitute an offer to purchase from the selected restaurant. Order confirmation occurs once the kitchen acknowledges the ticket and preparation commences.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Customers are advised to carefully double-check their cart items, dietary customization notes, delivery address, and final bill total before completing checkout.
        </p>
      </div>
    )
  },
  {
    id: 6,
    title: '6. Pricing, Fees & Taxes',
    shortTitle: 'Pricing & Taxes',
    category: 'Payments',
    icon: CreditCard,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          All prices displayed are in Indian Rupees (₹). Every order invoice transparently itemizes the dish cost, applicable restaurant GST/taxes, delivery fee (free), platform fee (₹14.39), small cart fee (if applicable for orders below ₹99), and voluntary delivery partner tips or foundation donations.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Online payment transactions are processed through RBI-authorized payment gateways (including Razorpay, UPI, cards, and net banking).
        </p>
      </div>
    )
  },
  {
    id: 7,
    title: '7. Order Cancellation Policy',
    shortTitle: 'Cancellation Policy',
    category: 'Payments',
    icon: RotateCcw,
    highlightBadge: 'Key Policy',
    content: (
      <div className="space-y-3.5">
        <p className="text-gray-700 leading-relaxed">
          We recognize that plans change. OXRO implements a fair, multi-tiered cancellation framework to balance customer convenience with minimizing cooked food wastage:
        </p>
        
        {/* 3-Stage Cancellation Visual Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/90 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                Stage 1
              </span>
              <span className="text-xs font-black text-emerald-700">100% Refundable</span>
            </div>
            <h5 className="font-extrabold text-sm text-gray-900 font-display">Before Cooking Begins</h5>
            <p className="text-xs text-gray-600 leading-relaxed">
              If cancelled within 60 seconds or prior to the restaurant accepting and preparing your ticket, a 100% full refund is initiated.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/90 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                Stage 2
              </span>
              <span className="text-xs font-black text-amber-700">Partial Fee</span>
            </div>
            <h5 className="font-extrabold text-sm text-gray-900 font-display">During Kitchen Prep</h5>
            <p className="text-xs text-gray-600 leading-relaxed">
              Once raw ingredients and cooking are underway, a cancellation fee up to the item value may apply to compensate the kitchen partner.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200/90 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-red-800 bg-red-100/80 px-2 py-0.5 rounded-full">
                Stage 3
              </span>
              <span className="text-xs font-black text-red-700">Restricted</span>
            </div>
            <h5 className="font-extrabold text-sm text-gray-900 font-display">After Dispatch / Rider In Transit</h5>
            <p className="text-xs text-gray-600 leading-relaxed">
              Once the rider has picked up the hot meal, cancellations are restricted to prevent food waste and protect partner rider safety.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700">
          <strong className="text-gray-900 font-bold block mb-0.5">Restaurant-Initiated Cancellation:</strong>
          If a restaurant cancels due to an out-of-stock dish or unexpected closure, an automatic 100% instant refund is credited with zero deductions.
        </div>
      </div>
    )
  },
  {
    id: 8,
    title: '8. Refund Policy & Timelines',
    shortTitle: 'Refund Policy',
    category: 'Payments',
    icon: RotateCcw,
    highlightBadge: 'Fast Resolution',
    content: (
      <div className="space-y-3.5">
        <p className="text-gray-700 leading-relaxed">
          Refunds are promptly granted for verified issues including confirmed non-delivery, restaurant cancellations, duplicate payment deductions, missing dishes, or validated food quality defects.
        </p>

        {/* Timeline Table */}
        <div className="bg-gray-50/80 rounded-2xl border border-gray-200 overflow-hidden text-xs">
          <div className="bg-gray-100/80 px-3.5 py-2 font-black text-gray-800 flex justify-between uppercase tracking-wider text-[11px]">
            <span>Payment Mode</span>
            <span>Estimated Refund SLA</span>
          </div>
          <div className="divide-y divide-gray-200/70">
            <div className="px-3.5 py-2.5 flex justify-between items-center">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> OXRO Wallet Balance
              </span>
              <span className="font-extrabold text-emerald-700">Instant (Within 5 Mins)</span>
            </div>
            <div className="px-3.5 py-2.5 flex justify-between items-center">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span> UPI (GPay, PhonePe, Paytm, BHIM)
              </span>
              <span className="font-semibold text-gray-700">1 &ndash; 2 Business Days</span>
            </div>
            <div className="px-3.5 py-2.5 flex justify-between items-center">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Credit &amp; Debit Cards
              </span>
              <span className="font-semibold text-gray-700">3 &ndash; 5 Banking Days</span>
            </div>
            <div className="px-3.5 py-2.5 flex justify-between items-center">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span> Net Banking
              </span>
              <span className="font-semibold text-gray-700">3 &ndash; 7 Banking Days</span>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 9,
    title: '9. Save Food Mission & OXRO Foundation',
    shortTitle: 'Save Food Mission',
    category: 'Sustainability',
    icon: Sparkles,
    highlightBadge: 'Green Initiative',
    content: (
      <div className="space-y-3.5">
        <p className="text-gray-700 leading-relaxed">
          OXRO is deeply committed to environmental responsibility, food rescue, and eliminating preventable culinary waste across Indian cities.
        </p>
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-amber-50 to-blue-50 border border-blue-200/90 flex flex-col sm:flex-row items-center gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-[#1E3A8A] text-white flex items-center justify-center shrink-0 shadow-sm text-2xl">
            🌱
          </div>
          <div className="space-y-0.5 text-center sm:text-left">
            <span className="text-[10px] uppercase font-black tracking-wider text-[#1E3A8A] block">
              Good Food. Brighter Futures.
            </span>
            <h5 className="text-base font-black font-display text-gray-900">
              Save Food &bull; Reduce Waste &bull; Feed India
            </h5>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every voluntary ₹2, ₹5, or ₹10 OXRO Foundation donation in your cart supports nutritious meals for underprivileged children in government schools.
            </p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 10,
    title: '10. Delivery Partner Operations & Conduct',
    shortTitle: 'Delivery Policy',
    category: 'Delivery',
    icon: Truck,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          Delivery partners operate as independent third-party service providers. Estimated delivery times are dynamic and calculated using real-time GPS traffic, weather conditions, order size, and kitchen rush.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Mutual respect between delivery executives and customers is strictly enforced. Any verbal abuse, harassment, or physical altercation will result in immediate platform suspension and legal reporting.
        </p>
      </div>
    )
  },
  {
    id: 11,
    title: '11. Offers, Coupons & Loyalty Program',
    shortTitle: 'Offers & Promos',
    category: 'Offers',
    icon: Tag,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          Promotional promo codes, first-order discounts, and festival vouchers are subject to minimum cart subtotal criteria, validity expiry, and specific restaurant participation.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Fraudulent practices such as multiple dummy account creation to exploit newcomer discount coupons violate our policy and will lead to account restrictions.
        </p>
      </div>
    )
  },
  {
    id: 12,
    title: '12. Customer Conduct & Fair Usage',
    shortTitle: 'Customer Conduct',
    category: 'Guidelines',
    icon: ShieldAlert,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          Customers must not place frivolous orders, engage in dishonest chargebacks, falsify delivery receipt claims, or harass support agents. Fair usage ensures low fees and reliable service for everyone.
        </p>
      </div>
    )
  },
  {
    id: 13,
    title: '13. Privacy & Personal Data Protection',
    shortTitle: 'Privacy',
    category: 'Privacy',
    icon: Lock,
    highlightBadge: 'DPDP Act',
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          OXRO adheres to Indian data protection principles under the Digital Personal Data Protection (DPDP) Act. We collect only necessary details (phone number, name, delivery coordinate) solely to dispatch your food safely.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Your payment data is securely tokenized using PCI-DSS Level 1 certified gateways. OXRO does not store raw credit card numbers or banking passwords.
        </p>
      </div>
    )
  },
  {
    id: 14,
    title: '14. Intellectual Property Rights',
    shortTitle: 'Intellectual Property',
    category: 'Legal',
    icon: Award,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          All platform trademarks, logos, typography, animations, proprietary food delivery routing algorithms, and website assets are the exclusive intellectual property of OXRO Private Limited.
        </p>
      </div>
    )
  },
  {
    id: 15,
    title: '15. Service Availability & Maintenance',
    shortTitle: 'Availability',
    category: 'Operations',
    icon: Clock,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          While we strive for 99.9% platform uptime, services may occasionally experience brief scheduled downtime for feature upgrades, security patching, or server maintenance.
        </p>
      </div>
    )
  },
  {
    id: 16,
    title: '16. Limitation of Liability',
    shortTitle: 'Liability Limit',
    category: 'Legal',
    icon: Scale,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          OXRO connects customers with restaurants and delivery partners. Nothing in these terms excludes consumer protection rights guaranteed by the Consumer Protection Act, 2019.
        </p>
      </div>
    )
  },
  {
    id: 17,
    title: '17. Account Suspension & Termination',
    shortTitle: 'Termination',
    category: 'Accounts',
    icon: AlertCircle,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          OXRO reserves the right to suspend accounts engaged in payment fraud, bot attacks, systemic abuse of delivery partners, or illegal activity under applicable Indian laws.
        </p>
      </div>
    )
  },
  {
    id: 18,
    title: '18. Policy Modifications & Amendments',
    shortTitle: 'Terms Changes',
    category: 'Updates',
    icon: Clock,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          OXRO may periodically update these Terms to reflect technological advancements, new product lines, or statutory amendments. The updated date at the top reflects the active version.
        </p>
      </div>
    )
  },
  {
    id: 19,
    title: '19. Governing Law & Jurisdiction',
    shortTitle: 'Governing Law',
    category: 'Legal',
    icon: Landmark,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          These Terms &amp; Conditions are governed by and construed under the laws of the Republic of India. Consumers retain full rights to approach competent Consumer Dispute Redressal Commissions.
        </p>
      </div>
    )
  },
  {
    id: 20,
    title: '20. Grievance Redressal & Customer Support Desk',
    shortTitle: 'Support & Grievance',
    category: 'Grievance',
    icon: Headset,
    highlightBadge: '24-48h SLA',
    content: (
      <div className="space-y-3.5">
        <p className="text-gray-700 leading-relaxed">
          In compliance with the Consumer Protection (E-Commerce) Rules, 2020, customer grievance contact details and official nodal addresses are provided below:
        </p>
        <div className="bg-gradient-to-br from-blue-50/70 to-white rounded-2xl p-5 border border-blue-200/90 shadow-2xs space-y-3 text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <Building className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <span><strong className="text-gray-900 font-bold">Operating Entity:</strong> OXRO Private Limited, India</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <span>
              <strong className="text-gray-900 font-bold">Official Support Email:</strong>{' '}
              <a href="mailto:info@oxro.in" className="text-[#1E3A8A] hover:underline font-extrabold font-mono">
                info@oxro.in
              </a>
            </span>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
            <span>
              <strong className="text-gray-900 font-bold">Registered Office:</strong>{' '}
              27/5, Abirami Garden, Chinnathirupathi, Salem-636008, Tamil Nadu, India
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <span>
              <strong className="text-gray-900 font-bold">Official Web Portal:</strong>{' '}
              <a href="https://oxro.in" target="_blank" rel="noopener noreferrer" className="text-[#1E3A8A] hover:underline font-bold">
                oxro.in
              </a>
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-500 font-medium pt-1">
          Grievance tickets are acknowledged within 24 hours, with complete formal resolution provided within 15 business days.
        </p>
      </div>
    )
  },
  {
    id: 21,
    title: '21. Severability of Provisions',
    shortTitle: 'Severability',
    category: 'Legal',
    icon: Scale,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 leading-relaxed">
          If any clause within these Terms is deemed unlawful or unenforceable by a court of competent jurisdiction, the remaining clauses shall continue in full force and effect.
        </p>
      </div>
    )
  },
  {
    id: 22,
    title: '22. Entire Agreement & Closing Notice',
    shortTitle: 'Entire Agreement',
    category: 'Final',
    icon: CheckCircle2,
    content: (
      <div className="space-y-3.5">
        <p className="text-gray-700 leading-relaxed">
          These Terms constitute the entire agreement between the user and OXRO concerning food ordering and marketplace services.
        </p>
        <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="font-extrabold text-[#0A2540] text-sm sm:text-base font-display">
            OXRO &mdash; Good Food Delivered Fast.
          </p>
          <p className="text-xs sm:text-sm text-gray-500 font-semibold">
            &copy; {new Date().getFullYear()} OXRO Private Limited. All rights reserved.
          </p>
        </div>
      </div>
    )
  }
];

export const TermsPage = ({
  onBack,
  onGoHome,
  initialSectionId = null
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeSectionId, setActiveSectionId] = useState(initialSectionId || 1);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Monitor scroll for back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle initial scroll
  useEffect(() => {
    if (initialSectionId) {
      setActiveSectionId(initialSectionId);
      setTimeout(() => {
        const el = document.getElementById(`page-terms-sec-${initialSectionId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 250);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSectionId]);

  // Filter sections by search and category
  const filteredSections = TERMS_SECTIONS.filter((sec) => {
    // Category check
    if (selectedCategory !== 'all') {
      const activeTab = CATEGORY_TABS.find((t) => t.id === selectedCategory);
      if (activeTab && activeTab.sectionIds && !activeTab.sectionIds.includes(sec.id)) {
        return false;
      }
    }
    // Search query check
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = sec.title.toLowerCase().includes(q);
      const matchShort = sec.shortTitle.toLowerCase().includes(q);
      const matchCategory = sec.category.toLowerCase().includes(q);
      return matchTitle || matchShort || matchCategory;
    }
    return true;
  });

  const scrollToSection = (id) => {
    setActiveSectionId(id);
    const el = document.getElementById(`page-terms-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FDFBF9] text-[#1E1E24] animate-fade-in pb-24 pt-16 sm:pt-20">
      
      {/* ================= STICKY TOP ACTION BAR ================= */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-15 flex items-center justify-between gap-3">
          
          {/* Back Button & Breadcrumbs */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBack || onGoHome}
              className="inline-flex items-center gap-1.5 text-gray-700 hover:text-[#1E3A8A] font-bold text-xs sm:text-sm transition-all py-1.5 px-3 rounded-full hover:bg-blue-50 border border-gray-200 hover:border-blue-200 cursor-pointer shadow-2xs active:scale-95"
              aria-label="Back to food ordering"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <div className="hidden xs:flex items-center gap-1.5 text-xs text-gray-400">
              <span className="hover:text-gray-700 transition cursor-pointer" onClick={onGoHome}>Home</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-extrabold text-gray-900">Legal &amp; Terms</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= ELEGANT WARM HERO SECTION ================= */}
      <div className="relative bg-gradient-to-b from-[#FFF7F2] via-[#FFFAF7] to-white border-b border-blue-100 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left Column: Heading, Subtitle, Trust Pillars & Entity Badges */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/90 border border-blue-200 text-xs text-[#1E3A8A] font-black tracking-wide shadow-2xs">
                <Scale className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>OXRO Legal &amp; Trust Center &bull; Updated Nov 2026</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-gray-900 leading-tight">
                Terms &amp; <span className="text-[#1E3A8A]">Conditions</span>
              </h1>
              
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal max-w-xl">
                Transparent, fair, and legally compliant policies governing your food orders, delivery, payments, cancellations, and refunds across India.
              </p>

              {/* 3 Clean Trust Pillars (No animations, crisp & elegant) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1.5 mb-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    Fair Cancellation
                  </span>
                  <span className="text-[11px] text-gray-500 leading-snug block">
                    Multi-stage rules safeguarding customers &amp; kitchens.
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    FSSAI Food Safety
                  </span>
                  <span className="text-[11px] text-gray-500 leading-snug block">
                    Licensed kitchens, tamper-evident sealed packaging.
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1.5 mb-1">
                    <Headset className="w-3.5 h-3.5 text-blue-900" />
                    24–48h Redressal
                  </span>
                  <span className="text-[11px] text-gray-500 leading-snug block">
                    Dedicated grievance desk under E-Commerce Rules.
                  </span>
                </div>
              </div>

              {/* Entity Information Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500 font-medium">
                <span className="font-extrabold text-gray-900 bg-white px-2.5 py-1 rounded-xl border border-gray-200 shadow-2xs">
                  Operated by OXRO Private Limited, India
                </span>
                <span>&bull;</span>
                <a
                  href="https://oxro.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1E3A8A] hover:underline font-bold bg-white px-2.5 py-1 rounded-xl border border-blue-200 shadow-2xs"
                >
                  oxro.in
                </a>
                <span>&bull;</span>
                <a
                  href="mailto:info@oxro.in"
                  className="text-[#1E3A8A] hover:underline font-bold bg-white px-2.5 py-1 rounded-xl border border-blue-200 shadow-2xs font-mono"
                >
                  info@oxro.in
                </a>
              </div>
            </div>

            {/* Right Column: Elegant Verified Trust & Safety Showcase Card with High-Res Image */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md sm:max-w-lg rounded-3xl overflow-hidden border border-blue-200/80 shadow-lg bg-white">
                <img
                  src="/terms-trust-hero.webp"
                  alt="OXRO Food Delivery Trust, Certified Freshness and Consumer Protection"
                  className="w-full h-auto object-cover aspect-[4/3] block"
                  loading="eager"
                />
                
                {/* Elegant Trust Footnote */}
                <div className="p-3.5 sm:p-4 bg-white border-t border-blue-100 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1E3A8A] flex items-center justify-center font-black shrink-0">
                      <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <div>
                      <p className="font-extrabold text-gray-900 leading-tight">Certified Trust &amp; Safety</p>
                      <p className="text-[11px] text-gray-500">FSSAI Standards &bull; Tamper-Evident Packaging</p>
                    </div>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200 shadow-2xs">
                    ✓ 100% Compliant
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ================= MAIN CONTAINER ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10">
        
        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Table of Contents (Sticky on Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">
                  Directory Index
                </span>
                <span className="text-xs font-black text-[#1E3A8A] font-mono">
                  {filteredSections.length} Shown
                </span>
              </div>

              <div className="max-h-[60vh] overflow-y-auto space-y-1 pr-1.5 text-xs">
                {filteredSections.map((sec) => {
                  const isActive = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl font-bold flex items-center justify-between transition-all cursor-pointer text-xs ${
                        isActive
                          ? 'bg-blue-50 text-[#1E3A8A] border border-blue-200/80 font-black shadow-2xs translate-x-1'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
                      }`}
                    >
                      <span className="truncate">{sec.title}</span>
                      {sec.highlightBadge && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-[#1E3A8A]/10 text-[#1E3A8A] shrink-0 ml-1">
                          {sec.highlightBadge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Support Box */}
            <div className="bg-gradient-to-br from-blue-50/80 via-white to-amber-50/50 p-5 rounded-3xl border border-blue-200/80 shadow-2xs space-y-2.5 text-xs">
              <span className="text-[10px] uppercase font-black text-[#1E3A8A] tracking-wider block">
                Official Redressal
              </span>
              <h4 className="font-black text-sm text-gray-900 font-display">Grievance &amp; Customer Support</h4>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                Need clarification regarding a refund, order cancellation, or restaurant policy? Contact our compliance desk.
              </p>
              <a
                href="mailto:info@oxro.in"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E3A8A] text-white font-extrabold text-xs shadow-xs hover:bg-blue-950 transition"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>info@oxro.in</span>
              </a>
            </div>
          </aside>

          {/* Right Main Articles Content */}
          <main className="lg:col-span-8 space-y-5">
            {filteredSections.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-3">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1E3A8A] flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <p className="text-base font-bold text-gray-800">No sections found matching "{searchQuery}"</p>
                <p className="text-xs text-gray-500">Try searching with a broader keyword like "refund", "cancellation", or "order".</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-2 px-5 py-2 rounded-xl bg-[#1E3A8A] text-white text-xs font-black cursor-pointer shadow-xs hover:bg-blue-950 transition"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredSections.map((sec) => {
                const Icon = sec.icon || FileText;
                return (
                  <article
                    key={sec.id}
                    id={`page-terms-sec-${sec.id}`}
                    className="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs hover:border-blue-300/80 hover:shadow-sm transition-all space-y-4"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-blue-50 text-[#1E3A8A] font-black text-xs sm:text-sm flex items-center justify-center shrink-0 border border-blue-200/70 font-mono shadow-2xs">
                          {String(sec.id).padStart(2, '0')}
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                            {sec.category}
                          </span>
                          <h2 className="text-lg sm:text-xl font-black text-gray-900 font-display tracking-tight leading-snug">
                            {sec.title.replace(/^\d+\.\s*/, '')}
                          </h2>
                        </div>
                      </div>

                      {sec.highlightBadge && (
                        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100/90 text-[#1E3A8A] border border-blue-200/80 shadow-2xs">
                          {sec.highlightBadge}
                        </span>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="text-sm sm:text-[15px] text-gray-700 leading-relaxed font-normal">
                      {sec.content}
                    </div>
                  </article>
                );
              })
            )}

            {/* Official Legal Footer Card */}
            <div className="bg-gradient-to-br from-blue-50/70 via-white to-amber-50/50 rounded-3xl p-6 sm:p-8 text-center space-y-3.5 border border-blue-200/80 shadow-xs">
              <h3 className="font-black text-lg sm:text-xl tracking-tight font-display text-gray-900">
                OXRO &mdash; Food Delivered, Convenience Redefined.
              </h3>
              <p className="text-xs text-gray-600 max-w-lg mx-auto leading-relaxed">
                Committed to consumer trust, prompt grievance redressal, and fair platform practices across India.
              </p>
              <div className="pt-3 border-t border-gray-200 text-[11px] text-gray-500 space-y-1">
                <p>Operating Entity: <strong className="text-gray-900">OXRO Private Limited, India</strong></p>
                <p>Registered Office: 27/5, Abirami Garden, Chinnathirupathi, Salem-636008, Tamil Nadu</p>
                <p>
                  Website:{' '}
                  <a href="https://oxro.in" target="_blank" rel="noopener noreferrer" className="text-[#1E3A8A] font-bold hover:underline">
                    oxro.in
                  </a>
                  {' '}&bull;{' '}
                  Compliance:{' '}
                  <a href="mailto:info@oxro.in" className="text-[#1E3A8A] font-bold hover:underline">
                    info@oxro.in
                  </a>
                </p>
              </div>
            </div>

          </main>

        </div>

      </div>

      {/* ================= FLOATING BACK TO TOP BUTTON ================= */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-24 right-5 z-40 w-11 h-11 rounded-full bg-[#1E3A8A] text-white shadow-xl hover:bg-blue-950 transition-all flex items-center justify-center cursor-pointer active:scale-95 border-2 border-white"
          title="Back to Top"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}

    </div>
  );
};

export default TermsPage;
