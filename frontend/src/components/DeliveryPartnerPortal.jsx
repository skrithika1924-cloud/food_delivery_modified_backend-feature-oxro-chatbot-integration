import React, { useState, useEffect } from 'react';
import {
  Bike,
  X,
  Banknote,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Phone,
  User,
  MapPin,
  Clock,
  Lock,
  Wallet,
  Receipt,
  HelpCircle
} from 'lucide-react';
import {
  calculateSmartChange,
  requestSmartChangeAuth,
  processSmartChange,
  getPendingSmartChange
} from '../utils/walletService';

export const DeliveryPartnerPortal = ({
  isOpen,
  onClose,
  activeOrder = null,
  onSmartChangeSuccess,
  deliveryPartner = {
    id: 'dp-ramesh-12',
    name: 'Ramesh Kumar',
    phone: '+91 98765 12345',
    vehicle: 'Ather 450X (Electric)'
  }
}) => {
  // Preset order if no active order is in state
  const defaultOrder = {
    orderId: 'OXRO-300452',
    customerName: 'Priya Sharma',
    customerPhone: '+91 98765 43210',
    totalAmount: 300,
    deliveryAddress: 'Flat 402, Sunshine Apts, 100ft Road, Indiranagar, Bengaluru',
    paymentMethod: 'cod',
    paymentStatus: 'pending'
  };

  const currentOrder = activeOrder || defaultOrder;
  const orderAmount = Number(currentOrder.totalAmount ?? currentOrder.total) || 300;

  // Form states
  const [cashReceivedInput, setCashReceivedInput] = useState('500'); // Default ₹500 note as per user example!
  const [calculatedChange, setCalculatedChange] = useState(200);
  const [isSmartChangeSelected, setIsSmartChangeSelected] = useState(true);
  const [authStep, setAuthStep] = useState('input'); // 'input' | 'waiting_auth' | 'success' | 'failed'
  const [authCodeInput, setAuthCodeInput] = useState('');
  const [generatedAuthCode, setGeneratedAuthCode] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackInstruction, setFallbackInstruction] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentTransaction, setRecentTransaction] = useState(null);

  // Recalculate change whenever cashReceived changes
  useEffect(() => {
    const cash = Number(cashReceivedInput) || 0;
    if (cash >= orderAmount) {
      setCalculatedChange(cash - orderAmount);
    } else {
      setCalculatedChange(0);
    }
  }, [cashReceivedInput, orderAmount]);

  // Sync with active order COD preferences if available
  useEffect(() => {
    if (currentOrder?.codCashTendered) {
      setCashReceivedInput(String(currentOrder.codCashTendered));
    }
    if (typeof currentOrder?.codChangeToWallet === 'boolean') {
      setIsSmartChangeSelected(currentOrder.codChangeToWallet);
    }
  }, [currentOrder?.orderId, currentOrder?.codCashTendered, currentOrder?.codChangeToWallet]);

  // Listen for customer in-app approval event
  useEffect(() => {
    const handleCustomerApproved = (e) => {
      const detail = e.detail;
      if (detail && detail.orderId === currentOrder.orderId) {
        setStatusMessage('Customer approved transfer via Customer App!');
        // Automatically proceed
        handleFinalizeCredit(detail.authCode || 'APPROVED');
      }
    };

    window.addEventListener('oxro-smart-change-approved', handleCustomerApproved);
    return () => window.removeEventListener('oxro-smart-change-approved', handleCustomerApproved);
  }, [currentOrder.orderId]);

  if (!isOpen) return null;

  // Step 1: Partner clicks "Collect COD Payment & Transfer Change"
  const handleInitiateSmartChange = async () => {
    const cash = Number(cashReceivedInput);
    if (isNaN(cash) || cash < orderAmount) {
      alert(`Cash received (₹${cash}) must be at least the order amount (₹${orderAmount}).`);
      return;
    }

    if (calculatedChange === 0) {
      // Exact cash received, no change needed
      alert('Exact amount received. No change required.');
      return;
    }

    setIsProcessing(true);
    try {
      const authReq = await requestSmartChangeAuth({
        orderId: currentOrder.orderId,
        customerId: currentOrder.customerId || 'user-demo-001',
        customerName: currentOrder.customerName || 'Priya Sharma',
        deliveryPartnerId: deliveryPartner.id,
        deliveryPartnerName: deliveryPartner.name,
        orderAmount,
        cashReceived: cash
      });

      setGeneratedAuthCode(authReq.authCode);
      setAuthStep('waiting_auth');
      setStatusMessage('Authorization request sent to customer app.');
    } catch (err) {
      alert(err.message || 'Failed to initiate Smart Change');
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 2: Finalize Credit with Authorization code or customer app tap
  const handleFinalizeCredit = async (codeToUse) => {
    const authCode = codeToUse || authCodeInput;
    setIsProcessing(true);

    try {
      const idempotencyKey = `IDEMP-${currentOrder.orderId}-${cashReceivedInput}-${Date.now()}`;
      const res = await processSmartChange({
        idempotencyKey,
        orderId: currentOrder.orderId,
        customerId: currentOrder.customerId || 'user-demo-001',
        customerName: currentOrder.customerName || 'Priya Sharma',
        deliveryPartnerId: deliveryPartner.id,
        deliveryPartnerName: deliveryPartner.name,
        cashReceived: Number(cashReceivedInput),
        orderAmount,
        authCodeProvided: authCode || generatedAuthCode,
        simulateFailure
      });

      if (res.success) {
        setAuthStep('success');
        setRecentTransaction(res.transaction);
        setStatusMessage(res.message || '₹' + calculatedChange + ' change credited to customer wallet successfully.');
        if (onSmartChangeSuccess) {
          onSmartChangeSuccess(res);
        }
      } else {
        // Handled failure with fallback instruction!
        setAuthStep('failed');
        setStatusMessage(res.message || 'Wallet credit failed.');
        setFallbackInstruction(
          res.fallbackInstruction || `Please return ₹${calculatedChange} in physical cash to the customer immediately.`
        );
      }
    } catch (err) {
      setAuthStep('failed');
      setStatusMessage(err.message || 'Transaction error.');
      setFallbackInstruction(`Please return ₹${calculatedChange} in physical cash to the customer.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setAuthStep('input');
    setCashReceivedInput('500');
    setAuthCodeInput('');
    setStatusMessage('');
    setFallbackInstruction('');
    setSimulateFailure(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        role="dialog"
        aria-modal="true"
        aria-label="OXRO Delivery Partner App"
      >
        {/* Device simulation header bar */}
        <div className="bg-[#0A2540] text-white p-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1E3A8A] flex items-center justify-center text-white font-bold shadow-xs">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-400 block">
                OXRO Partner App
              </span>
              <h3 className="font-extrabold text-sm text-white font-display leading-none">
                {deliveryPartner.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
          
          {/* Active Assigned Order Card */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/90 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-gray-200/60 pb-2">
              <span className="font-mono font-black text-gray-900 text-xs sm:text-sm">
                Order #{currentOrder.orderId}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase">
                Cash on Delivery (COD)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-400 text-[10px] block font-bold uppercase">Customer</span>
                <span className="font-bold text-gray-900 block truncate">{currentOrder.customerName || 'Priya Sharma'}</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 text-[10px] block font-bold uppercase">Payable COD</span>
                <span className="text-base sm:text-lg font-black font-display text-gray-900">
                  ₹{orderAmount}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-gray-600 text-[11px] pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0 mt-0.5" />
              <span className="line-clamp-1">{currentOrder.deliveryAddress || 'Indiranagar, Bengaluru'}</span>
            </div>
          </div>

          {/* ================= VIEW 1: CASH COLLECTION & SMART CHANGE INPUT ================= */}
          {authStep === 'input' && (
            <div className="space-y-4">
              
              {/* Cash Received Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    <span>Cash Received from Customer</span>
                  </label>
                  <span className="text-[11px] text-gray-500 font-semibold">Enter bill amount</span>
                </div>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-black text-gray-700">₹</span>
                  <input
                    type="number"
                    min={orderAmount}
                    step="10"
                    value={cashReceivedInput}
                    onChange={(e) => setCashReceivedInput(e.target.value)}
                    placeholder="Enter cash amount (e.g. 500)"
                    className="w-full pl-9 pr-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100 text-lg font-black font-display text-gray-900 outline-none transition"
                  />
                </div>

                {/* Quick Currency Note Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
                  <span className="text-[10px] text-gray-400 uppercase shrink-0 font-bold">Quick Notes:</span>
                  {[
                    { label: `Exact (₹${orderAmount})`, val: String(orderAmount) },
                    { label: '₹500 note', val: '500' },
                    { label: '₹1000', val: '1000' },
                    { label: '₹2000', val: '2000' }
                  ].map((chip) => (
                    <button
                      key={chip.val}
                      type="button"
                      onClick={() => setCashReceivedInput(chip.val)}
                      className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold transition cursor-pointer shrink-0 ${
                        cashReceivedInput === chip.val
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-200'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Automatic Change Calculation Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-amber-50 border border-blue-200/90 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 font-semibold">Order Bill Amount:</span>
                  <span className="font-extrabold text-gray-900">₹{orderAmount}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 font-semibold">Cash Handed Over:</span>
                  <span className="font-extrabold text-gray-900">₹{cashReceivedInput || 0}</span>
                </div>
                <div className="pt-2 border-t border-blue-200/80 flex items-center justify-between">
                  <span className="font-black text-gray-900 text-sm font-display">
                    Change to Return:
                  </span>
                  <span className="text-xl font-black font-display text-[#1E3A8A]">
                    ₹{calculatedChange}
                  </span>
                </div>
              </div>

              {/* OXRO Smart Change Option Switch */}
              <div className="p-3.5 rounded-2xl border-2 border-blue-200 bg-blue-50/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-gray-900">
                        OXRO Smart Change
                      </h4>
                      <p className="text-[10px] text-gray-500 font-medium">
                        Credit change directly to Customer Wallet
                      </p>
                    </div>
                  </div>

                  <input
                    type="checkbox"
                    checked={isSmartChangeSelected}
                    onChange={(e) => setIsSmartChangeSelected(e.target.checked)}
                    className="w-5 h-5 accent-[#1E3A8A] cursor-pointer"
                  />
                </div>

                {isSmartChangeSelected && (
                  <div className="text-[11px] text-[#0A2540] font-semibold bg-white p-2.5 rounded-xl border border-blue-100 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Requires customer authorization prior to credit.</span>
                  </div>
                )}
              </div>

              {/* Simulation switch to test failure handling */}
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[11px] font-bold text-gray-600">Simulate Network Failure</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-red-500"></div>
                </label>
              </div>

              {/* Primary Action Button */}
              {isSmartChangeSelected && calculatedChange > 0 ? (
                <button
                  type="button"
                  onClick={handleInitiateSmartChange}
                  disabled={isProcessing || Number(cashReceivedInput) < orderAmount}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#1E3A8A] hover:bg-blue-950 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-98 disabled:opacity-50 cursor-pointer"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Transfer ₹{calculatedChange} via Smart Change</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => alert(`Marked order #${currentOrder.orderId} as settled with ₹${calculatedChange} physical change returned.`)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gray-800 hover:bg-gray-900 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-98 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Collect Payment (Physical Cash Change)</span>
                </button>
              )}

            </div>
          )}

          {/* ================= VIEW 2: WAITING FOR CUSTOMER AUTHORIZATION ================= */}
          {authStep === 'waiting_auth' && (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 rounded-full bg-blue-100 text-[#1E3A8A] flex items-center justify-center mx-auto animate-pulse">
                <Lock className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Status: Pending Customer Approval
                </span>
                <h4 className="text-base font-black text-gray-900 font-display">
                  Obtain Customer Authorization
                </h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Transfer of <strong>₹{calculatedChange}</strong> to Customer Wallet requires authorization.
                </p>
              </div>

              {/* Two ways to authorize */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-left space-y-3 text-xs">
                <div>
                  <span className="font-extrabold text-gray-900 block text-xs">
                    Option A: Customer In-App Tap
                  </span>
                  <span className="text-gray-500 text-[11px] block mt-0.5">
                    Customer can tap &ldquo;Approve&rdquo; directly on their live order tracker screen.
                  </span>
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <span className="font-extrabold text-gray-900 block text-xs">
                    Option B: Enter Customer 4-Digit PIN
                  </span>
                  <span className="text-gray-500 text-[11px] block mt-0.5">
                    Ask customer for the PIN displayed on their tracker screen:
                  </span>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={authCodeInput}
                      onChange={(e) => setAuthCodeInput(e.target.value)}
                      placeholder="e.g. 4821"
                      className="w-32 py-2 px-3 rounded-xl border border-gray-300 text-center font-mono font-black text-base text-gray-900 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleFinalizeCredit(authCodeInput)}
                      disabled={isProcessing || authCodeInput.length < 4}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#1E3A8A] text-white font-extrabold text-xs hover:bg-blue-950 disabled:opacity-50 transition cursor-pointer"
                    >
                      {isProcessing ? 'Verifying...' : 'Verify & Credit'}
                    </button>
                  </div>
                </div>

                {/* Test helper showing generated code for easy pairing */}
                <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-950 flex items-center justify-between">
                  <span>Demo Hint (Customer PIN):</span>
                  <span className="font-mono font-black text-[#1E3A8A] text-sm bg-white px-2 py-0.5 rounded border border-blue-200">
                    {generatedAuthCode}
                  </span>
                </div>
              </div>

              {/* Cancel or switch back */}
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-bold text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                &larr; Cancel and re-enter cash
              </button>
            </div>
          )}

          {/* ================= VIEW 3: SUCCESS STATE ================= */}
          {authStep === 'success' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  Transaction Successful
                </span>
                <h4 className="text-xl font-black font-display text-gray-900">
                  ₹{calculatedChange} Credited to Wallet!
                </h4>
                <p className="text-xs text-gray-600 max-w-xs mx-auto leading-relaxed">
                  The remaining change was successfully transferred to the customer&apos;s OXRO Wallet. Order #{currentOrder.orderId} is now settled.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 text-left text-xs space-y-2">
                <div className="flex items-center justify-between text-gray-500">
                  <span>Transaction ID:</span>
                  <span className="font-mono font-bold text-gray-900">{recentTransaction?.transactionId || 'TXN-SUCCESS'}</span>
                </div>
                <div className="flex items-center justify-between text-gray-500">
                  <span>Cash Collected by You:</span>
                  <span className="font-bold text-gray-900">₹{cashReceivedInput}</span>
                </div>
                <div className="flex items-center justify-between text-gray-500">
                  <span>Order Payable Amount:</span>
                  <span className="font-bold text-gray-900">₹{orderAmount}</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
                  <span className="font-extrabold text-gray-900">Smart Change to Wallet:</span>
                  <span className="font-black text-emerald-600 text-sm">₹{calculatedChange}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-2xl bg-[#0A2540] text-white font-extrabold text-xs shadow-md hover:bg-[#143B66] transition cursor-pointer"
                >
                  Done &bull; Complete Delivery
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                  title="Test again"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ================= VIEW 4: FAILED CREDIT FALLBACK STATE ================= */}
          {authStep === 'failed' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-sm">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-red-800 bg-red-100 px-3 py-1 rounded-full">
                  Status: Transaction Failed
                </span>
                <h4 className="text-lg font-black font-display text-gray-900">
                  Wallet Credit Could Not Complete
                </h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  {statusMessage || 'Banking or authorization error occurred.'}
                </p>
              </div>

              {/* Requirement: Clear Fallback Instruction */}
              <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-left text-xs space-y-2">
                <div className="flex items-center gap-2 text-red-900 font-extrabold">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Approved Delivery Partner Action:</span>
                </div>
                <p className="text-red-950 font-black text-sm leading-snug">
                  {fallbackInstruction || `Return ₹${calculatedChange} in physical cash to the customer immediately.`}
                </p>
                <p className="text-red-700 text-[11px] leading-relaxed">
                  Do not leave customer premises until physical change is safely handed over or support ticket is filed.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    alert(`Physical cash change of ₹${calculatedChange} returned to customer. Order settled.`);
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-gray-900 hover:bg-black text-white font-extrabold text-xs shadow-md transition cursor-pointer"
                >
                  Confirm Physical Cash Returned &bull; ₹{calculatedChange}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-3 px-4 rounded-2xl border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold text-xs transition cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 border-t border-gray-100 text-center text-[10px] text-gray-400 font-medium">
          OXRO Smart Change &bull; Delivery Partner Module v1.2 &bull; 256-bit Secure Ledger
        </div>
      </div>
    </div>
  );
};

export default DeliveryPartnerPortal;
