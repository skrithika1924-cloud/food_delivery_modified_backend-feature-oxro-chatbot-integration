import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Trash2,
  ShieldCheck,
  Mail,
  Clock,
  Scale,
  AlertTriangle,
  FileText,
  ArrowUp,
  CheckCircle2,
  Lock,
  Copy,
  Check
} from 'lucide-react';

const DOCUMENT_CONTROL = [
  { field: 'App name', detail: 'oxro' },
  { field: 'Website', detail: 'oxro.in' },
  { field: 'Applies to', detail: 'oxro App · Website oxro.in · customer, rider and restaurant accounts' },
  { field: 'Support & privacy email', detail: 'care@oxro.in', isEmail: true },
  { field: 'Registered office', detail: '27/5, Abirami Garden, Chinnathirupathi, Salem – 636008, Tamil Nadu, India' },
  {
    field: 'Governing frameworks',
    detail: 'Google Play – User Data & Account Deletion · DPDP Act, 2023 · IT (SPDI) Rules, 2011'
  },
  { field: 'Last updated', detail: '23 December 2026' }
];

const DATA_DISPOSITION_ROWS = [
  {
    category: 'Account profile',
    whatHappens: 'Deleted',
    keptFor: '—',
    why: 'No longer needed once the account is closed'
  },
  {
    category: 'Addresses & location',
    whatHappens: 'Deleted',
    keptFor: '—',
    why: 'Directly identifies you; collected for delivery only'
  },
  {
    category: 'Order history',
    whatHappens: 'Deleted (invoice kept)',
    keptFor: '72 months',
    why: 'GST and accounting records — Rule 66, CGST Rules, 2017'
  },
  {
    category: 'Ratings & reviews',
    whatHappens: 'Deleted or anonymised',
    keptFor: '—',
    why: 'Public contributions may be de-identified so other users keep their context'
  },
  {
    category: 'Wallet & payments',
    whatHappens: 'Deleted (disputes kept)',
    keptFor: 'Until resolved + 180 days',
    why: 'Open refund, chargeback or dispute. No card number or CVV is ever stored — RBI tokenisation, so only a token reference exists and it is purged'
  },
  {
    category: 'Support chats',
    whatHappens: 'Deleted (open cases kept)',
    keptFor: 'Until the case closes',
    why: 'Needed to resolve a live matter'
  },
  {
    category: 'Device & session',
    whatHappens: 'Deleted',
    keptFor: '—',
    why: 'Session tokens and push tokens are revoked on closure'
  },
  {
    category: 'Partner records (rider & restaurant)',
    whatHappens: 'Operational deleted; payout & KYC kept',
    keptFor: '5 years',
    why: 'Money-laundering rules and RBI payment-data requirements'
  },
  {
    category: 'Tax & accounting records',
    whatHappens: 'Retained',
    keptFor: '72 months · 8 financial years · 6 years',
    why: 'CGST Rules 2017 · Companies Act 2013 s.128 · Income-tax Act 1961 s.44AA'
  },
  {
    category: 'Security & fraud logs',
    whatHappens: 'Retained — restricted',
    keptFor: '90 days, up to 2 years if investigated',
    why: 'Preventing account takeover and re-abuse — s.8, DPDP Act, 2023'
  },
  {
    category: 'Marketing opt-out proof',
    whatHappens: 'Retained',
    keptFor: 'Withdrawal + 3 years',
    why: 'Evidence that we honoured your opt-out — s.6, DPDP Act, 2023'
  },
  {
    category: 'Backups',
    whatHappens: 'Purged on rotation',
    keptFor: 'Up to 30 days',
    why: 'Encrypted and isolated; never queried for business purposes'
  },
  {
    category: 'Everything else',
    whatHappens: 'Deleted immediately',
    keptFor: '—',
    why: 's.12, DPDP Act, 2023 — right to correction and erasure'
  }
];

const TIMELINE_ROWS = [
  {
    when: 'Within 48 hours',
    what: 'Acknowledged.',
    detail: 'We confirm receipt with a reference number and tell you immediately if anything is blocking the request.'
  },
  {
    when: 'Within 3 working days',
    what: 'Identity verified.',
    detail: 'We contact you on the phone or email registered to your account. We never ask for your password, PIN or card details.'
  },
  {
    when: 'Within 30 days',
    what: 'Erasure completed.',
    detail: 'Your data is erased from active systems. Anything we must keep by law is moved to restricted storage with a purge date set.'
  },
  {
    when: 'Same day as execution',
    what: 'Written confirmation.',
    detail: 'We email you what was deleted, what was kept and for how long, and why. Keep it — it is your record.'
  },
  {
    when: 'At period end',
    what: 'Statutory records purged',
    detail: 'automatically when their retention period expires, without further action from you.'
  }
];

const RIGHTS_ROWS = [
  {
    right: 'Right to access',
    section: 's.11',
    givesYou: 'Ask what data we hold about you, why we process it, and who we shared it with. Answered in plain language.'
  },
  {
    right: 'Right to correction',
    section: 's.12',
    givesYou: 'Have inaccurate data corrected and incomplete data completed, without undue delay.'
  },
  {
    right: 'Right to erasure',
    section: 's.12',
    givesYou: 'Have your data erased when it is no longer needed, or when you withdraw consent. This document is that right in operation.'
  },
  {
    right: 'Grievance redressal',
    section: 's.13',
    givesYou: 'Complain about how we handled your data and get a timely, accountable answer.'
  },
  {
    right: 'Right to nominate',
    section: 's.14',
    givesYou: 'Nominate someone to exercise your rights over your data if you die or become incapacitated.'
  },
  {
    right: 'Withdrawal of consent',
    section: 's.6',
    givesYou: 'Withdraw consent for any processing that relies on it, at any time, as easily as you gave it.'
  }
];

const LEGAL_FRAMEWORK_ROWS = [
  {
    instrument: 'Google Play — User Data & Account Deletion',
    status: 'In force',
    requires: 'An in-app path to deletion and a functional, discoverable web resource that names the app and lets users delete without reinstalling it. An email pathway is expressly allowed.'
  },
  {
    instrument: 'Digital Personal Data Protection Act, 2023 § Rules, 2025',
    status: 'Phased',
    requires: 'Act No. 22 of 2023, enacted 11 August 2023. Rules notified as G.S.R. 846(E) on 13 November 2025. Definitions and Board machinery in force since 13 Nov 2025; core rights and obligations commence 13 May 2027.'
  },
  {
    instrument: 'IT (SPDI) Rules, 2011',
    status: 'In force',
    requires: 'Continues to apply alongside the DPDP framework, including the duty to designate a grievance redressal officer and to respond within one month.'
  }
];

const GRIEVANCE_ROWS = [
  { item: 'Grievance Officer', detail: 'care@oxro.in — designated under the IT (SPDI) Rules, 2011. Name and direct particulars available on request.' },
  { item: 'Subject line', detail: 'oxro – Data Grievance (or oxro – Account Deletion Request for a deletion request)' },
  { item: 'Acknowledgement', detail: 'Within 48 hours, with a reference number' },
  { item: 'Resolution', detail: 'Within 30 days of receipt — the one-month outer limit under Rule 5(9), IT (SPDI) Rules, 2011' },
  { item: 'Escalation level 1', detail: 'Head of Compliance, OXRO Private Limited — if unresolved after 30 days' },
  { item: 'Escalation level 2', detail: 'Data Protection Board of India once functional, or the Consumer Commission under the Consumer Protection Act, 2019' }
];

const DIRECTORY_ITEMS = [
  { id: 'doc-control', label: 'Document Control' },
  { id: 'sec-1', label: '1. Before You Delete' },
  { id: 'sec-2', label: '2. How to Request Deletion' },
  { id: 'sec-3', label: '3. Deleted vs. Retained' },
  { id: 'sec-4', label: '4. Deletion Timeline' },
  { id: 'sec-5', label: '5. Your Rights' },
  { id: 'sec-6', label: '6. Legal Framework' },
  { id: 'sec-7', label: '7. Grievance Redressal' },
  { id: 'sec-8', label: '8. Full Policy Terms' }
];

const SUBJECT_LINE = 'oxro – Account Deletion Request';

export const AccountDeletionPage = ({ onBack, onGoHome, onOpenPrivacyPolicy }) => {
  const [activeSectionId, setActiveSectionId] = useState('doc-control');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [copiedSubject, setCopiedSubject] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setActiveSectionId(id);
    const el = document.getElementById(`account-del-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopySubject = () => {
    navigator.clipboard?.writeText(SUBJECT_LINE).then(() => {
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2000);
    }).catch(() => {});
  };

  const mailtoHref = `mailto:care@oxro.in?subject=${encodeURIComponent(SUBJECT_LINE)}&body=${encodeURIComponent(
    'Hello oxro Support Team,\n\nI want to permanently delete my oxro account and the personal data associated with it.\n\nRegistered Phone Number: \nRegistered Email Address: \nReason (optional): \n\nThank you.'
  )}`;

  return (
    <div className="min-h-screen bg-[#FDFBF9] text-[#1E1E24] animate-fade-in pb-24 pt-16 sm:pt-20">
      {/* Sticky Top Action Bar */}
      <div className="back-navigation-toolbar sticky top-14 sm:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBack || onGoHome}
              className="inline-flex items-center gap-1.5 text-gray-700 hover:text-[#1E3A8A] font-bold text-xs sm:text-sm transition-all py-1.5 px-3 rounded-full hover:bg-blue-50 border border-gray-200 hover:border-blue-200 cursor-pointer shadow-2xs active:scale-95"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <div className="hidden xs:flex items-center gap-1.5 text-xs text-gray-400">
              <span className="hover:text-gray-700 transition cursor-pointer" onClick={onGoHome}>
                Home
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-extrabold text-gray-900">Account Deletion Policy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <div className="relative bg-gradient-to-b from-[#FFF7F2] via-[#FFFAF7] to-white border-b border-blue-100 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/90 border border-blue-200 text-xs text-[#1E3A8A] font-black tracking-wide shadow-2xs">
              <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Last Updated 23 December 2026</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-[#0A2540] leading-tight">
              Account Deletion <span className="text-[#1E3A8A]">Policy</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 font-medium leading-relaxed">
              Permanently delete your oxro account and the personal data associated with it.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-[#EA580C]/10 text-[#C2410C] font-extrabold border border-[#EA580C]/20">
                OXRO PRIVATE LIMITED
              </span>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1E3A8A] font-extrabold border border-blue-200">
                Your Data, Your Choice
              </span>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1E3A8A] hover:bg-[#0A2540] text-white font-bold transition shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Request Deletion via care@oxro.in</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Desktop Index */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">
                  Policy Sections
                </span>
                <span className="text-xs font-black text-[#1E3A8A] font-mono">8 Sections</span>
              </div>
              <nav className="space-y-1">
                {DIRECTORY_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      activeSectionId === item.id
                        ? 'bg-[#1E3A8A] text-white shadow-xs'
                        : 'text-gray-600 hover:bg-blue-50 hover:text-[#1E3A8A]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Policy Document Body */}
          <div className="lg:col-span-9 space-y-8">
            {/* Document Control Table */}
            <section
              id="account-del-doc-control"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-4"
            >
              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold w-1/3">Field</th>
                      <th className="px-4 py-3 font-extrabold">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {DOCUMENT_CONTROL.map((row) => (
                      <tr key={row.field} className="hover:bg-blue-50/40">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.field}</td>
                        <td className="px-4 py-3 text-gray-700">
                          {row.isEmail ? (
                            <a href={`mailto:${row.detail}`} className="text-[#1E3A8A] font-bold hover:underline">
                              {row.detail}
                            </a>
                          ) : (
                            row.detail
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Document control</p>
            </section>

            {/* 1. Before You Delete */}
            <section
              id="account-del-sec-1"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-4"
            >
              <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">1. Before You Delete</h2>
              <p className="text-sm text-gray-500">Four things to know first.</p>
              <ul className="space-y-3 text-sm text-gray-700 leading-relaxed list-disc pl-5">
                <li>
                  <strong className="text-gray-900">Deletion is permanent and cannot be undone.</strong> It takes effect once your request is verified and processed.
                </li>
                <li>
                  Settle any <strong className="text-gray-900">wallet balance, active order or pending refund</strong> first — or just tell us in your email and we will handle it with you.
                </li>
                <li>
                  Some records are <strong className="text-gray-900">kept because the law requires it</strong> — mainly tax, accounting and transaction records. The full list and periods are in section 3.
                </li>
                <li>
                  We will <strong className="text-gray-900">never ask for your password, PIN or payment credentials</strong>. Anyone who does is not from oxro.
                </li>
              </ul>
            </section>

            {/* 2. How to Request Account Deletion */}
            <section
              id="account-del-sec-2"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">2. How to Request Account Deletion</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Four steps. Guaranteed to work from any browser, with or without the oxro app installed.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#1E3A8A] text-white text-[11px] font-black tracking-wide">
                      STEP 1
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">Email our support team</h3>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Send an email to{' '}
                    <a href={mailtoHref} className="font-bold text-[#1E3A8A] hover:underline">
                      care@oxro.in
                    </a>{' '}
                    from, or quoting, the contact details registered to your oxro account — your{' '}
                    <strong className="text-gray-900">registered phone number</strong> and{' '}
                    <strong className="text-gray-900">registered email address</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#1E3A8A] text-white text-[11px] font-black tracking-wide">
                        STEP 2
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">Use the required subject line</h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopySubject}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A] bg-white px-2.5 py-1 rounded-lg border border-blue-200 hover:bg-blue-50 cursor-pointer"
                    >
                      {copiedSubject ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSubject ? 'Copied' : 'Copy subject'}</span>
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Enter exactly: <strong className="text-gray-900 font-mono bg-white px-2 py-0.5 rounded border border-gray-200">{SUBJECT_LINE}</strong>. This routes your request to the privacy queue instead of general support.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#1E3A8A] text-white text-[11px] font-black tracking-wide">
                      STEP 3
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">State what you want and why</h3>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Clearly say you want to <strong className="text-gray-900">permanently delete your oxro account and the personal data associated with it</strong>. A reason is optional and does not affect whether we process the request. Flag anything outstanding so we deal with it in the same thread.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#1E3A8A] text-white text-[11px] font-black tracking-wide">
                      STEP 4
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">Verification, then confirmation</h3>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    We contact you on the phone or email <strong className="text-gray-900">registered to your account</strong> to confirm it is really you, then process the request and <strong className="text-gray-900">email you written confirmation</strong> listing what was deleted and what was retained, and why.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4 sm:p-5 space-y-2">
                <p className="text-xs sm:text-sm font-extrabold text-[#EA580C]">Note</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">No other pathway is ever required.</strong> We will not ask you to reinstall the app, sign in again, visit a different site, or contact a third party.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Where you delete your account yourself from the app or the website, we erase it on confirmation — you should not have to ask us separately. This page exists so the same control is available even when the app is gone.
                </p>
              </div>
            </section>

            {/* 3. What Is Deleted, and What Is Retained */}
            <section
              id="account-del-sec-3"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">3. What Is Deleted, and What Is Retained</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Every category of data we hold, what happens to it, and how long anything that survives your request is kept. Retained data is never used for marketing or profiling.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold">Data category</th>
                      <th className="px-4 py-3 font-extrabold">What happens</th>
                      <th className="px-4 py-3 font-extrabold">Kept for</th>
                      <th className="px-4 py-3 font-extrabold">Why</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {DATA_DISPOSITION_ROWS.map((row) => (
                      <tr key={row.category} className="hover:bg-blue-50/40 align-top">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.category}</td>
                        <td className="px-4 py-3 text-gray-700">{row.whatHappens}</td>
                        <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{row.keptFor}</td>
                        <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Table 1 — oxro account data: disposition after deletion</p>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-4 sm:p-5 space-y-2">
                <p className="text-sm font-extrabold text-[#1E3A8A]">Retention principles</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">We do not sell your personal data</strong> — not before deletion, not after, and not in aggregated form that could be linked back to you.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Statutory records are held in separate, access-restricted storage and purged automatically when their period expires.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Backups:</strong> data may persist in encrypted disaster-recovery backups for up to <strong className="text-gray-900">30 days</strong> after erasure before being overwritten on the normal rotation. That copy is isolated, never queried for business purposes, and cannot serve your account.
                </p>
              </div>
            </section>

            {/* 4. Deletion Timeline */}
            <section
              id="account-del-sec-4"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">4. Deletion Timeline</h2>
                <p className="text-sm text-gray-500 mt-1">What happens after you press send, and by when.</p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold w-1/3">When</th>
                      <th className="px-4 py-3 font-extrabold">What happens</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {TIMELINE_ROWS.map((row) => (
                      <tr key={row.when} className="hover:bg-blue-50/40 align-top">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.when}</td>
                        <td className="px-4 py-3 text-gray-700 leading-relaxed">
                          <strong className="text-gray-900">{row.what}</strong> {row.detail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Table 2 — processing stages and committed deadlines</p>

              <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4 sm:p-5 space-y-2">
                <p className="text-sm font-extrabold text-[#EA580C]">What to expect</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Typical case:</strong> no wallet balance, no active order, no open dispute, and a quick reply from you — erasure is usually done within <strong className="text-gray-900">3 to 5 working days</strong>.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Afterwards:</strong> your registered phone number and email are released, so you can create a new account later. The two are entirely separate, no old data is restored, and there is no undelete facility.
                </p>
              </div>
            </section>

            {/* 5. Your Rights */}
            <section
              id="account-del-sec-5"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">5. Your Rights</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Deletion is one of several rights you hold over your data under the Digital Personal Data Protection Act, 2023. oxro honours all of them now, ahead of the statutory commencement date.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold">Right</th>
                      <th className="px-4 py-3 font-extrabold">Section</th>
                      <th className="px-4 py-3 font-extrabold">What it gives you</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {RIGHTS_ROWS.map((row) => (
                      <tr key={row.right} className="hover:bg-blue-50/40 align-top">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.right}</td>
                        <td className="px-4 py-3 text-gray-700 font-mono">{row.section}</td>
                        <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.givesYou}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Table 3 — rights under Chapter III of the DPDP Act, 2023</p>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-4 sm:p-5 space-y-2">
                <p className="text-sm font-extrabold text-[#1E3A8A]">Corresponding obligations</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Our side of it (s.8, DPDP Act):</strong> we keep reasonable security safeguards, notify you and the Data Protection Board of India of a breach, and erase data that is no longer necessary.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Duties of a Data Principal (s.15):</strong> the Act expects you to give information that is true and not misleading and not to impersonate anyone when exercising your rights — which is why we verify identity before erasing an account.
                </p>
              </div>
            </section>

            {/* 6. Legal Framework */}
            <section
              id="account-del-sec-6"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">6. Legal Framework</h2>
                <p className="text-sm text-gray-500 mt-1">The instruments this document operates under.</p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold w-1/3">Instrument</th>
                      <th className="px-4 py-3 font-extrabold w-28">Status</th>
                      <th className="px-4 py-3 font-extrabold">What it requires of us</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {LEGAL_FRAMEWORK_ROWS.map((row) => (
                      <tr key={row.instrument} className="hover:bg-blue-50/40 align-top">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.instrument}</td>
                        <td className="px-4 py-3 text-gray-700">{row.status}</td>
                        <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.requires}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Table 4 — governing frameworks</p>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-4 sm:p-5 space-y-2">
                <p className="text-sm font-extrabold text-[#1E3A8A]">Compliance position</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">We are not waiting for 13 May 2027.</strong> The erasure right (s.12), access right (s.11), grievance route (s.13) and security-safeguard duty (s.8) are the standard oxro already works to.{' '}
                  <strong className="text-gray-900">Everything in this document is a live commitment now</strong>, not a promise to comply later.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  The Data Protection Board of India has been established (G.S.R. 844(E), 13 November 2025, head office in the National Capital Region, sanctioned strength of four members) but is not yet fully functional. Until its complaint procedures open, grievances are handled through the route in section 7, and you keep your rights under the Consumer Protection Act, 2019 and the IT (SPDI) Rules, 2011.
                </p>
              </div>
            </section>

            {/* 7. Grievance Redressal */}
            <section
              id="account-del-sec-7"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">7. Grievance Redressal</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Complaints about your data, or a deletion request that has not been completed, follow a defined route with defined deadlines. Every complaint gets a reference number and a named person behind it.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#0A2540] text-white">
                      <th className="px-4 py-3 font-extrabold w-1/3">Item</th>
                      <th className="px-4 py-3 font-extrabold">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {GRIEVANCE_ROWS.map((row) => (
                      <tr key={row.item} className="hover:bg-blue-50/40 align-top">
                        <td className="px-4 py-3 font-semibold text-gray-900">{row.item}</td>
                        <td className="px-4 py-3 text-gray-700 leading-relaxed">{row.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs italic text-gray-500">Table 5 — grievance route and timelines</p>

              <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4 sm:p-5 space-y-2">
                <p className="text-sm font-extrabold text-[#EA580C]">Our commitment</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">We never close a complaint with silence.</strong> If we need longer than 30 days, you get a written explanation and a new date.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Escalating to an external authority does not stop us working on your case.
                </p>
              </div>
            </section>

            {/* 8. Account Deletion Policy — Full Terms */}
            <section
              id="account-del-sec-8"
              className="scroll-mt-32 bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-7 shadow-xs space-y-6"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">
                  8. Account Deletion Policy — Full Terms
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  The terms governing how OXRO Private Limited handles your account and personal data on deletion.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.1 Who this policy applies to</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  This policy applies to every individual whose personal data <strong className="text-gray-900">OXRO Private Limited</strong> (&ldquo;oxro&rdquo;, &ldquo;we&rdquo;) processes as a Data Fiduciary — covering customer, delivery-partner (rider) and restaurant-partner accounts across the oxro apps and oxro.in.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Under the Digital Personal Data Protection Act, 2023 (the &ldquo;<strong className="text-gray-900">DPDP Act</strong>&rdquo;), you are the <strong className="text-gray-900">Data Principal</strong>. Read this alongside our Privacy Policy and Terms of Service; where they differ on deletion, this policy governs.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.2 Your right, and our obligation</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Where you delete your account yourself from the app or the website, <strong className="text-gray-900">we erase it on confirmation</strong> — you should not have to ask us separately. Deletion is an obligation we owe you, not a favour you petition for.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  This document exists so the same result is available <strong className="text-gray-900">without the app</strong>: if you have uninstalled oxro, changed phones or simply cannot sign in, you can still complete a request from any browser. <strong className="text-gray-900">You never need to reinstall the app, and we will not ask you to.</strong>
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.3 How to request deletion</h3>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-700 leading-relaxed">
                  <li>
                    Email <strong className="text-gray-900">care@oxro.in</strong> using, or quoting, your registered contact details.
                  </li>
                  <li>
                    Subject: <strong className="text-gray-900">oxro – Account Deletion Request</strong>
                  </li>
                  <li>
                    State that you want to <strong className="text-gray-900">permanently delete your account and the personal data associated with it</strong>.
                  </li>
                  <li>
                    Give your <strong className="text-gray-900">registered phone number and email</strong> so we can verify you.
                  </li>
                  <li>
                    Mention anything outstanding — wallet balance, active order, refund — so it is settled in the same thread.
                  </li>
                </ol>
                <p className="text-sm text-gray-700 leading-relaxed pt-1">
                  <strong className="text-gray-900">Verification:</strong> we contact you on the phone or email registered to your account. <strong className="text-gray-900">We will never ask for your password, PIN, card number, CVV or one-time password.</strong> If anyone asks for those, they are not from oxro.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.4 What is deleted, and what is kept</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  The full disposition of every data category, with exact retention periods and the statute behind each, is Table 1 above. In short: <strong className="text-gray-900">deleted</strong> — profile, phone, email, addresses, location history, order history, ratings, device and session data, wallet linkage and operational partner records; <strong className="text-gray-900">kept because the law requires it</strong> — tax, invoice and accounting records, partner payout and KYC records, open disputes and chargebacks, security and fraud logs, proof of your marketing opt-out; <strong className="text-gray-900">anonymised</strong> — statistical aggregates that can no longer be linked to you.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Where we use service providers to process your data, we delete it from our own systems and instruct them to do the same. <strong className="text-gray-900">We do not sell your personal data.</strong> Retained data is never used for marketing or profiling and is purged automatically when its period ends.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.5 How long it takes</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  As set out in Table 2: acknowledged <strong className="text-gray-900">within 48 hours</strong>, identity verified <strong className="text-gray-900">within 3 working days</strong>, erasure completed <strong className="text-gray-900">within 30 days</strong>, followed by written confirmation of what was deleted, what was kept and why.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Once complete, deletion is <strong className="text-gray-900">permanent and irreversible</strong>. Your registered phone number and email are released, so you may register again later — the new account is separate and restores no prior data.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  If your request touches an active dispute, fraud investigation or legal hold, we process everything not subject to that hold immediately and complete the rest when the matter closes, telling you which is which.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.6 Security, children and transfers</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Security (s.8, DPDP Act).</strong> We maintain reasonable security practices appropriate to the data — encryption in transit and at rest, role-based access control, and segregation of statutory records from operational data. In the event of a personal data breach we will notify affected users and the Data Protection Board of India within the prescribed timelines.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Children (s.9, DPDP Act).</strong> oxro is not directed at children and we do not knowingly create accounts for anyone below the age at which they can contract in India. If you believe a child has an account, tell us and we will delete it on verification — without requiring the child to ask.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Transfers outside India (s.16, DPDP Act).</strong> Where a provider is located outside India, the transfer remains subject to this same schedule and the same erasure rights. Geography does not extend a record&rsquo;s life.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.7 Your other rights</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Alongside deletion you hold the <strong className="text-gray-900">right to access</strong> (s.11), the <strong className="text-gray-900">right to correction and erasure</strong> (s.12), the <strong className="text-gray-900">right of grievance redressal</strong> (s.13), the <strong className="text-gray-900">right to nominate</strong> (s.14), and the <strong className="text-gray-900">right to withdraw consent</strong> (s.6) — summarised in section 5.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Access and correction requests go to <strong className="text-gray-900">care@oxro.in</strong>. We respond in plain language, within a reasonable period, and charge nothing for a first request.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.8 Grievance redressal and external complaints</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Write to the Grievance Officer at <strong className="text-gray-900">care@oxro.in</strong>. We acknowledge <strong className="text-gray-900">within 48 hours</strong> and resolve <strong className="text-gray-900">within 30 days</strong> — the one-month outer limit under Rule 5(9) of the IT (SPDI) Rules, 2011. If unresolved after 30 days you may escalate to the Head of Compliance, and thereafter to the <strong className="text-gray-900">Data Protection Board of India</strong> once its complaint procedures are in force, or to the Consumer Commission under the Consumer Protection Act, 2019.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Nothing here limits your right to approach a statutory authority.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <h3 className="text-base font-extrabold text-[#1E3A8A]">8.9 Contact information</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">App name:</strong> oxro &nbsp;|&nbsp;{' '}
                  <strong className="text-gray-900">Company / Data Fiduciary:</strong> OXRO Private Limited, Salem – 636008, Tamil Nadu, India
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Support &amp; privacy:</strong>{' '}
                  <a href="mailto:care@oxro.in" className="text-[#1E3A8A] font-semibold hover:underline">
                    care@oxro.in
                  </a>{' '}
                  &nbsp;|&nbsp; <strong className="text-gray-900">General enquiries:</strong>{' '}
                  <a href="mailto:info@oxro.in" className="text-[#1E3A8A] font-semibold hover:underline">
                    info@oxro.in
                  </a>{' '}
                  &nbsp;|&nbsp; <strong className="text-gray-900">Restaurant partners:</strong>{' '}
                  <a href="mailto:help@oxro.in" className="text-[#1E3A8A] font-semibold hover:underline">
                    help@oxro.in
                  </a>
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Website:</strong> oxro.in &nbsp;|&nbsp;{' '}
                  <strong className="text-gray-900">Privacy Policy:</strong> oxro.in/privacy &nbsp;|&nbsp;{' '}
                  <strong className="text-gray-900">Registered office:</strong> 27/5, Abirami Garden, Chinnathirupathi, Salem – 636008, Tamil Nadu, India
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  This policy may change to reflect law or practice; the <strong className="text-gray-900">last updated</strong> date in the document control table changes whenever it does.
                </p>

                <div className="pt-4 text-center border-t border-gray-200 mt-4">
                  <button
                    type="button"
                    onClick={onOpenPrivacyPolicy}
                    className="text-sm font-extrabold text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    Read our Privacy Policy at oxro.in/privacy as well.
                  </button>
                </div>
              </div>
            </section>

            {/* Bottom Entity Footer Note */}
            <div className="p-6 rounded-3xl bg-white border border-gray-200 text-center space-y-1.5 shadow-xs">
              <p className="font-extrabold text-[#0A2540] text-sm sm:text-base font-display">
                OXRO Private Limited &bull; Account Deletion Policy
              </p>
              <p className="text-xs text-gray-500">
                Registered office: 27/5, Abirami Garden, Chinnathirupathi, Salem – 636008, Tamil Nadu, India
              </p>
            </div>
          </div>
        </div>
      </div>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-24 right-5 z-40 w-11 h-11 rounded-full bg-[#1E3A8A] hover:bg-[#0A2540] text-white shadow-lg flex items-center justify-center transition hover:scale-105 cursor-pointer"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default AccountDeletionPage;
