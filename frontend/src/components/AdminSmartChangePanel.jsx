import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  X,
  Play,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  BarChart3,
  Receipt,
  Download,
  Database,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  Wallet,
  User,
  Plus,
  Minus,
  AlertCircle,
  Clock,
  Sparkles,
  Gift,
  Ticket,
  Tag
} from 'lucide-react';
import { AdminCouponsSection } from './AdminCouponsSection';
import {
  getAdminReconciliation,
  runAdminTestSuite,
  getAdminCustomers,
  adminAdjustWallet
} from '../utils/walletService';

export const AdminSmartChangePanel = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('wallets'); // 'wallets' | 'reconciliation' | 'coupons'
  const [data, setData] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [runningTests, setRunningTests] = useState(false);

  // Manual adjustment modal state
  const [adjustModalUser, setAdjustModalUser] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustDirection, setAdjustDirection] = useState('credit');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustError, setAdjustError] = useState('');
  const [adjustSuccess, setAdjustSuccess] = useState('');
  const [adjusting, setAdjusting] = useState(false);

  // Transaction filter in admin
  const [txnFilter, setTxnFilter] = useState('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [reconRes, custRes] = await Promise.all([
        getAdminReconciliation(),
        getAdminCustomers(customerSearch)
      ]);
      setData(reconRes);
      setCustomers(custRes);
    } catch (err) {
      console.error('Failed loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, customerSearch]);

  const handleRunTests = async () => {
    setRunningTests(true);
    try {
      const res = await runAdminTestSuite();
      setTestResults(res);
      loadData();
    } catch (err) {
      alert(err.message || 'Error running test suite');
    } finally {
      setRunningTests(false);
    }
  };

  const handleApplyAdjustment = async (e) => {
    e.preventDefault();
    setAdjustError('');
    setAdjustSuccess('');

    if (!adjustReason || !adjustReason.trim()) {
      setAdjustError('A mandatory audit reason is required for any balance adjustments.');
      return;
    }

    const amt = Number(adjustAmount);
    if (!amt || isNaN(amt) || amt <= 0) {
      setAdjustError('Please enter a valid positive adjustment amount.');
      return;
    }

    setAdjusting(true);
    try {
      const res = await adminAdjustWallet({
        userId: adjustModalUser.userId,
        amount: amt,
        direction: adjustDirection,
        reason: adjustReason.trim()
      });

      setAdjustSuccess(res.message || 'Adjustment applied successfully.');
      setAdjustAmount('');
      setAdjustReason('');
      loadData();
      setTimeout(() => {
        setAdjustModalUser(null);
        setAdjustSuccess('');
      }, 1500);
    } catch (err) {
      setAdjustError(err.message || 'Adjustment failed.');
    } finally {
      setAdjusting(false);
    }
  };

  if (!isOpen) return null;

  const report = data?.report || {
    totalCodCashCollected: 0,
    totalSmartChangeCredited: 0,
    successfulCreditsCount: 0,
    failedCreditsCount: 0,
    totalWalletLiability: 0,
    partnerCashInHand: 0,
    ledgerCount: 0
  };

  const ledger = data?.ledger || [];

  const filteredLedger = ledger.filter((entry) => {
    // Type filter
    if (txnFilter !== 'all') {
      if (txnFilter === 'TOPUP' && entry.type !== 'TOPUP') return false;
      if (txnFilter === 'ORDER_PAYMENT' && entry.type !== 'ORDER_PAYMENT' && entry.type !== 'WALLET_PAYMENT') return false;
      if (txnFilter === 'REFUND' && entry.type !== 'REFUND') return false;
      if (txnFilter === 'CASHBACK' && entry.type !== 'CASHBACK') return false;
      if (txnFilter === 'failed' && entry.status !== 'failed') return false;
    }

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (entry.orderId && entry.orderId.toLowerCase().includes(q)) ||
      (entry.transactionId && entry.transactionId.toLowerCase().includes(q)) ||
      (entry.userId && entry.userId.toLowerCase().includes(q)) ||
      (entry.userName && entry.userName.toLowerCase().includes(q)) ||
      (entry.customerName && entry.customerName.toLowerCase().includes(q)) ||
      (entry.description && entry.description.toLowerCase().includes(q)) ||
      (entry.status && entry.status.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        role="dialog"
        aria-modal="true"
        aria-label="OXRO Admin Wallet & Smart Change Panel"
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-gray-900 via-slate-900 to-[#0A2540] text-white p-5 sm:p-6 flex items-center justify-between border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 font-black shadow-xs">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-black">
                  Admin Panel
                </span>
                <span className="text-xs text-gray-400 font-mono">v3.0 &bull; Digital Wallet &amp; Ledger Audit</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black font-display text-white tracking-tight">
                OXRO Wallet Management &amp; COD Reconciliation
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRunTests}
              disabled={runningTests}
              className="px-3.5 py-2 rounded-xl bg-[#1E3A8A] hover:bg-blue-950 text-white font-extrabold text-xs shadow-md flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Play className={`w-3.5 h-3.5 ${runningTests ? 'animate-spin' : ''}`} />
              <span>{runningTests ? 'Testing...' : 'Run Automated Tests'}</span>
            </button>
            <button
              type="button"
              onClick={loadData}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="bg-gray-900 px-6 py-2 border-b border-gray-800 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('wallets')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'wallets'
                ? 'bg-amber-400 text-black shadow-xs'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Customer Wallets &amp; Adjustments ({customers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reconciliation')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'reconciliation'
                ? 'bg-amber-400 text-black shadow-xs'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Master Transaction Ledger ({ledger.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coupons')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'coupons'
                ? 'bg-amber-400 text-black shadow-xs'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>Coupons & Offers</span>
          </button>
        </div>

        {/* Metrics Bar - Shown for Wallets & Reconciliation */}
        {activeTab !== 'coupons' && (
          <div className="p-4 sm:p-6 bg-gray-50/80 border-b border-gray-200 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Total COD Cash Collected
            </span>
            <span className="text-xl font-black font-display text-gray-900 block mt-1">
              ₹{report.totalCodCashCollected}
            </span>
            <span className="text-[11px] text-emerald-600 font-bold block mt-0.5">
              Collected by Delivery Partners
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-blue-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-[#1E3A8A] block tracking-wider">
              Smart Change Credited
            </span>
            <span className="text-xl font-black font-display text-[#1E3A8A] block mt-1">
              ₹{report.totalSmartChangeCredited}
            </span>
            <span className="text-[11px] text-gray-600 font-semibold block mt-0.5">
              {report.successfulCreditsCount} successful credits
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Active Wallet Liability
            </span>
            <span className="text-xl font-black font-display text-purple-700 block mt-1">
              ₹{report.totalWalletLiability}
            </span>
            <span className="text-[11px] text-purple-600 font-semibold block mt-0.5">
              Total Customer Balance Held
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Audit Ledger Count
            </span>
            <span className="text-xl font-black font-display text-gray-900 block mt-1">
              {ledger.length} txns
            </span>
            <span className="text-[11px] text-blue-900 font-semibold block mt-0.5">
              100% Idempotent Entries
            </span>
          </div>
        </div>
      )}

        {/* Content Body */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-5">
          {testResults && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-300 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-emerald-900 uppercase">
                  Automated Test Results ({testResults.totalTests} Tests)
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  {testResults.allPassed ? 'ALL PASSED ✓' : 'SOME FAILED ✗'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {testResults.testResults?.map((t, idx) => (
                  <div key={idx} className="p-2 bg-white rounded-lg border border-emerald-200 text-[11px] flex items-center justify-between">
                    <span className="font-semibold text-gray-800">{t.name}</span>
                    <span className="font-bold text-emerald-600">{t.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 1: CUSTOMER WALLETS & ADJUSTMENTS */}
          {activeTab === 'wallets' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-gray-900 font-display">
                    Customer Digital Wallets
                  </h3>
                  <p className="text-xs text-gray-500">
                    Search customer accounts, inspect lifetime totals, and perform authorized audit adjustments
                  </p>
                </div>

                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by customer name or ID..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              {customers.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-xs">
                  No customer wallets found.
                </div>
              ) : (
                <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
                        <tr>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Available Balance</th>
                          <th className="py-3 px-4">Promo Credits</th>
                          <th className="py-3 px-4">Money Added</th>
                          <th className="py-3 px-4">Money Spent</th>
                          <th className="py-3 px-4">Cashback</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium">
                        {customers.map((c) => (
                          <tr key={c.userId} className="hover:bg-gray-50/70 transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-blue-100 text-[#1E3A8A] font-bold flex items-center justify-center text-xs">
                                  {c.userName?.charAt(0) || 'U'}
                                </div>
                                <div>
                                  <span className="font-bold text-gray-900 block">{c.userName}</span>
                                  <span className="text-[10px] font-mono text-gray-400">{c.userId}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-black font-display text-emerald-700 text-sm">
                              ₹{c.balanceInRupees || 0}
                            </td>
                            <td className="py-3 px-4 font-bold text-purple-600">
                              ₹{c.promoBalanceInRupees || 0}
                            </td>
                            <td className="py-3 px-4 text-gray-700">
                              ₹{c.totalAddedInRupees || 0}
                            </td>
                            <td className="py-3 px-4 text-gray-700">
                              ₹{c.totalSpentInRupees || 0}
                            </td>
                            <td className="py-3 px-4 text-amber-600 font-bold">
                              ₹{c.totalCashbackInRupees || 0}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdjustModalUser(c);
                                  setAdjustError('');
                                  setAdjustSuccess('');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-[11px] font-extrabold shadow-2xs transition cursor-pointer"
                              >
                                Adjust Balance
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MASTER TRANSACTION LEDGER */}
          {activeTab === 'reconciliation' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {[
                    { id: 'all', label: 'All Transactions' },
                    { id: 'TOPUP', label: 'Top-ups' },
                    { id: 'ORDER_PAYMENT', label: 'Order Payments' },
                    { id: 'REFUND', label: 'Refunds' },
                    { id: 'CASHBACK', label: 'Cashback' },
                    { id: 'failed', label: 'Failed' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTxnFilter(f.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                        txnFilter === f.id
                          ? 'bg-[#1E3A8A] text-white shadow-2xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by ID, order, customer..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              {filteredLedger.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-xs">
                  No ledger entries match this criteria.
                </div>
              ) : (
                <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
                        <tr>
                          <th className="py-3 px-4">Txn ID / Date</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Type</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Balance After</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Description / Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium font-mono text-[11px]">
                        {filteredLedger.map((t) => {
                          const isCredit = t.direction === 'credit';
                          const amt = ((t.amount || 0) / 100) || t.changeAmount || t.amountDebited || 0;
                          const bal = ((t.balanceAfter || 0) / 100) || t.newWalletBalance || 0;
                          return (
                            <tr key={t.transactionId || Math.random()} className="hover:bg-gray-50/70 transition">
                              <td className="py-3 px-4">
                                <span className="font-bold text-gray-900 block">{t.transactionId}</span>
                                <span className="text-[10px] text-gray-400 font-sans">
                                  {new Date(t.createdAt || t.timestamp || Date.now()).toLocaleTimeString()}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-sans text-gray-800">
                                {t.userName || t.customerName || t.userId || 'Customer'}
                              </td>
                              <td className="py-3 px-4 font-sans font-bold text-gray-700">
                                {t.type}
                              </td>
                              <td className={`py-3 px-4 font-black font-display text-sm font-sans ${
                                isCredit ? 'text-emerald-600' : 'text-gray-900'
                              }`}>
                                {isCredit ? `+₹${amt}` : `-₹${amt}`}
                              </td>
                              <td className="py-3 px-4 text-gray-500 font-sans">
                                ₹{bal}
                              </td>
                              <td className="py-3 px-4 font-sans">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  t.status === 'successful'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : t.status === 'failed'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}>
                                  {t.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-sans text-gray-600 max-w-xs truncate">
                                {t.description}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COUPONS & OFFERS MANAGEMENT */}
          {activeTab === 'coupons' && <AdminCouponsSection />}
        </div>
      </div>

      {/* MANUAL ADJUSTMENT MODAL */}
      {adjustModalUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-gray-200 overflow-hidden animate-scale-up">
            <div className="bg-gray-900 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm">Authorized Balance Adjustment</h3>
                <p className="text-[11px] text-gray-400">Target: {adjustModalUser.userName} ({adjustModalUser.userId})</p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustModalUser(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyAdjustment} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Adjustment Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustDirection('credit')}
                    className={`py-2 rounded-xl font-extrabold flex items-center justify-center gap-1.5 border ${
                      adjustDirection === 'credit'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-2xs'
                        : 'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                  >
                    <Plus className="w-4 h-4" /> Credit Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustDirection('debit')}
                    className={`py-2 rounded-xl font-extrabold flex items-center justify-center gap-1.5 border ${
                      adjustDirection === 'debit'
                        ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-2xs'
                        : 'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                  >
                    <Minus className="w-4 h-4" /> Debit Funds
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Amount in ₹</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Mandatory Audit Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows="3"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Explain why this adjustment is authorized (e.g. Compensation for missing item in Order #OXRO-1029)..."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              {adjustError && (
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{adjustError}</span>
                </div>
              )}

              {adjustSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{adjustSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={adjusting}
                className="w-full py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-extrabold shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {adjusting ? 'Recording Ledger Transaction...' : 'Confirm Audit Adjustment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSmartChangePanel;
