import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  ShieldCheck,
  Search,
  Building,
  Mail,
  MapPin,
  Globe,
  Printer,
  CheckCircle2,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { TERMS_SECTIONS } from './TermsPage';

export { TERMS_SECTIONS };

export const TermsModal = ({
  isOpen,
  onClose,
  initialSectionId = null
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState(initialSectionId || 1);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (initialSectionId) {
        setActiveSectionId(initialSectionId);
        setTimeout(() => {
          const el = document.getElementById(`terms-modal-sec-${initialSectionId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      }
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialSectionId]);

  if (!isOpen) return null;

  const filteredSections = searchQuery.trim()
    ? TERMS_SECTIONS.filter((sec) =>
        sec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sec.shortTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (sec.category && sec.category.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : TERMS_SECTIONS;

  const scrollToSection = (id) => {
    setActiveSectionId(id);
    const el = document.getElementById(`terms-modal-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-black/75 backdrop-blur-md animate-fade-in text-gray-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div className="bg-white w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden relative animate-scale-up">
        
        {/* ================= HEADER ================= */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-50 via-white to-amber-50/60 p-5 sm:p-6 relative shrink-0 border-b border-blue-100">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 flex items-center justify-center transition-all cursor-pointer focus:outline-none shadow-2xs"
            aria-label="Close Terms & Conditions"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] border border-blue-200/80">
              Official Legal Document
            </span>
            <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
              Operated by OXRO Private Limited, India
            </span>
          </div>

          <h2 id="terms-modal-title" className="text-xl sm:text-2xl md:text-3xl font-black font-display tracking-tight text-gray-900">
            OXRO Terms &amp; <span className="text-[#1E3A8A]">Conditions</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 font-medium mt-0.5 flex items-center gap-2">
            <span>Legally Binding Agreement</span>
            <span>&bull;</span>
            <span className="text-[#1E3A8A] font-mono font-bold">oxro.in</span>
          </p>
        </div>

        {/* ================= SEARCH & QUICK NAV BAR ================= */}
        <div className="p-3 sm:p-4 bg-gray-50/90 border-b border-gray-200/90 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          {/* Search box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search terms (e.g. refund, cancellation, support)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-7 py-2 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Key shortcut pill links */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-[11px] font-bold">
            <span className="text-gray-400 text-[10px] uppercase font-bold shrink-0 hidden md:inline">Jump:</span>
            {[
              { id: 7, label: 'Cancellation' },
              { id: 8, label: 'Refunds' },
              { id: 9, label: 'Save Food' },
              { id: 20, label: 'Support & Grievance' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="px-2.5 py-1 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-[#1E3A8A] hover:border-blue-200 shadow-2xs shrink-0 cursor-pointer active:scale-95 transition-all"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= 2-COLUMN SCROLLABLE BODY ================= */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Table of Contents */}
          <aside className="hidden md:block w-64 border-r border-gray-100 bg-[#FBFBFC] p-3 overflow-y-auto space-y-1 text-xs shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 px-2 block mb-2">
              All 22 Sections
            </span>
            {filteredSections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-[#1E3A8A] border border-blue-200/80 font-black'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <span className="truncate">{sec.title}</span>
                  {sec.highlightBadge && (
                    <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-[#1E3A8A]/10 text-[#1E3A8A] shrink-0 ml-1">
                      {sec.highlightBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Right Main Content Panel */}
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-gray-700 leading-relaxed scroll-smooth">
            
            {/* Header intro box */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/70 to-amber-50/60 border border-blue-200/80 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="font-extrabold text-gray-900 text-sm">
                  OXRO FOOD DELIVERY PLATFORM &bull; TERMS &amp; CONDITIONS
                </h4>
                <p className="text-xs text-gray-600">
                  Operated by: <strong>OXRO Private Limited, India</strong> &bull; Official Web: <a href="https://oxro.in" target="_blank" rel="noopener noreferrer" className="text-[#1E3A8A] font-bold hover:underline">oxro.in</a>
                </p>
              </div>
            </div>

            {/* Render Filtered Sections */}
            {filteredSections.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <p className="text-base font-bold">No sections found matching "{searchQuery}"</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 px-4 py-1.5 rounded-full bg-[#1E3A8A] text-white text-xs font-bold"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              filteredSections.map((sec) => (
                <article
                  key={sec.id}
                  id={`terms-modal-sec-${sec.id}`}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200/80 shadow-2xs hover:border-blue-200 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-50 text-[#1E3A8A] font-mono font-black text-xs flex items-center justify-center">
                        {sec.id}
                      </span>
                      <h3 className="font-black text-sm sm:text-base text-gray-900 font-display">
                        {sec.title.replace(/^\d+\.\s*/, '')}
                      </h3>
                    </div>
                    {sec.highlightBadge && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] shadow-2xs">
                        {sec.highlightBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-gray-700">
                    {sec.content}
                  </div>
                </article>
              ))
            )}

            {/* Official Closing Footer Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 via-white to-amber-50 text-gray-900 text-center space-y-2 mt-8 border border-blue-200/80 shadow-2xs">
              <p className="font-black text-sm sm:text-base tracking-tight font-display text-gray-900">
                OXRO &mdash; Food Delivered, Convenience Redefined.
              </p>
              <p className="text-xs text-gray-600">
                &copy; {new Date().getFullYear()} OXRO Private Limited. All rights reserved.
              </p>
              <p className="text-[11px] text-gray-500">
                Registered Office: 27/5, Abirami Garden, Chinnathirupathi, Salem-636008 &bull; Support: info@oxro.in
              </p>
            </div>

          </main>
        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="p-3.5 sm:p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="hidden xs:inline">Governed by the Consumer Protection (E-Commerce) Rules, 2020</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-white text-gray-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              title="Print Terms & Conditions"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white text-xs font-black shadow-xs transition active:scale-95 cursor-pointer"
            >
              I Understand &amp; Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TermsModal;
