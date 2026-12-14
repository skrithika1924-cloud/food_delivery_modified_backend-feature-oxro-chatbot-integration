import React, { useState, useEffect } from 'react';
import {
  Tag,
  Ticket,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  RefreshCw,
  Calendar,
  CreditCard,
  Building,
  UserCheck,
  ShieldCheck,
  Power,
  Percent,
  X
} from 'lucide-react';
import { couponService } from '../utils/couponService';

export const AdminCouponsSection = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const initialForm = {
    code: '',
    title: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderAmount: '199',
    maxDiscountAmount: '100',
    startDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    totalUsageLimit: '1000',
    perCustomerUsageLimit: '1',
    firstOrderOnly: false,
    applicableRestaurants: '',
    applicablePaymentMethods: 'all',
    terms: 'Offer valid on eligible orders.\nCannot be combined with other offers.\nStandard OXRO terms apply.'
  };
  const [formData, setFormData] = useState(initialForm);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await couponService.getAllAdminCoupons();
      setCoupons(data || []);
    } catch (err) {
      console.error('Error fetching admin coupons:', err);
      setErrorMsg('Failed to load coupons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setFormData(initialForm);
    setIsModalOpen(true);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      title: coupon.title || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: String(coupon.discountValue || ''),
      minOrderAmount: String(coupon.minOrderAmount || '0'),
      maxDiscountAmount: coupon.maxDiscountAmount ? String(coupon.maxDiscountAmount) : '',
      startDate: coupon.startDate ? new Date(coupon.startDate).toISOString().split('T')[0] : '',
      expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate).toISOString().split('T')[0] : '',
      totalUsageLimit: coupon.totalUsageLimit ? String(coupon.totalUsageLimit) : '',
      perCustomerUsageLimit: String(coupon.perCustomerUsageLimit || 1),
      firstOrderOnly: Boolean(coupon.firstOrderOnly),
      applicableRestaurants: Array.isArray(coupon.applicableRestaurants) ? coupon.applicableRestaurants.join(', ') : '',
      applicablePaymentMethods: Array.isArray(coupon.applicablePaymentMethods) ? coupon.applicablePaymentMethods.join(', ') : 'all',
      terms: Array.isArray(coupon.terms) ? coupon.terms.join('\n') : ''
    });
    setIsModalOpen(true);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleToggleActive = async (coupon) => {
    try {
      const updated = await couponService.updateAdminCoupon(coupon.id || coupon.code, {
        isActive: !coupon.isActive
      });
      setCoupons((prev) =>
        prev.map((c) => (c.code === coupon.code ? { ...c, isActive: updated.isActive } : c))
      );
      setSuccessMsg(`Coupon '${coupon.code}' ${updated.isActive ? 'activated' : 'deactivated'}.`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to toggle coupon status.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleDelete = async (coupon) => {
    if (!window.confirm(`Are you sure you want to delete coupon '${coupon.code}'?`)) return;
    try {
      await couponService.deleteAdminCoupon(coupon.id || coupon.code);
      setCoupons((prev) => prev.filter((c) => c.code !== coupon.code));
      setSuccessMsg(`Coupon '${coupon.code}' deleted.`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete coupon.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.discountValue) {
      setErrorMsg('Coupon code and discount value are required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const payload = {
      code: formData.code.trim().toUpperCase(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      discountType: formData.discountType,
      discountValue: Number(formData.discountValue),
      minOrderAmount: Number(formData.minOrderAmount) || 0,
      maxDiscountAmount: formData.maxDiscountAmount ? Number(formData.maxDiscountAmount) : null,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : new Date().toISOString(),
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : new Date(Date.now() + 90 * 86400000).toISOString(),
      totalUsageLimit: formData.totalUsageLimit ? Number(formData.totalUsageLimit) : null,
      perCustomerUsageLimit: Number(formData.perCustomerUsageLimit) || 1,
      firstOrderOnly: Boolean(formData.firstOrderOnly),
      applicableRestaurants: formData.applicableRestaurants
        ? formData.applicableRestaurants.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      applicablePaymentMethods: formData.applicablePaymentMethods
        ? formData.applicablePaymentMethods.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
        : ['all'],
      terms: formData.terms
        ? formData.terms.split('\n').map((s) => s.trim()).filter(Boolean)
        : []
    };

    try {
      if (editingCoupon) {
        const updated = await couponService.updateAdminCoupon(editingCoupon.id || editingCoupon.code, payload);
        setCoupons((prev) =>
          prev.map((c) => (c.code === editingCoupon.code ? updated : c))
        );
        setSuccessMsg(`Coupon '${updated.code}' updated successfully!`);
      } else {
        const created = await couponService.createAdminCoupon(payload);
        setCoupons((prev) => [created, ...prev]);
        setSuccessMsg(`Coupon '${created.code}' created successfully!`);
      }
      setIsModalOpen(false);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Operation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCoupons = coupons.filter((c) => {
    if (statusFilter === 'active' && !c.isActive) return false;
    if (statusFilter === 'inactive' && c.isActive) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      (c.title && c.title.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q))
    );
  });

  const totalRedemptions = coupons.reduce((acc, c) => acc + (c.usedCount || 0), 0);
  const activeCount = coupons.filter((c) => c.isActive).length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden text-xs">
      {/* Top Banner Stats */}
      <div className="p-4 sm:p-5 bg-gray-50 border-b border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Total Coupons
          </span>
          <span className="text-xl font-black font-display text-gray-900 block mt-1">
            {coupons.length}
          </span>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Active Offers
          </span>
          <span className="text-xl font-black font-display text-emerald-600 block mt-1">
            {activeCount}
          </span>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Total Redemptions
          </span>
          <span className="text-xl font-black font-display text-brand-orange block mt-1">
            {totalRedemptions}
          </span>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            First-Order Specials
          </span>
          <span className="text-xl font-black font-display text-indigo-600 block mt-1">
            {coupons.filter((c) => c.firstOrderOnly).length}
          </span>
        </div>
      </div>

      {/* Action Controls & Filters */}
      <div className="p-4 bg-white border-b border-gray-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search coupon by code or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-orange text-xs uppercase"
            />
          </div>

          <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200">
            {['all', 'active', 'inactive'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-[11px] font-black uppercase transition cursor-pointer ${
                  statusFilter === st ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadCoupons}
            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 transition text-gray-600"
            title="Refresh coupons"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 bg-brand-orange hover:bg-blue-950 text-white font-black rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Create New Coupon</span>
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 font-bold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Coupons Table List */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading coupons...</div>
        ) : filteredCoupons.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Ticket className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p className="font-bold text-gray-600">No coupons match your filter</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCoupons.map((coupon) => (
              <div
                key={coupon.id || coupon.code}
                className={`p-4 rounded-2xl bg-white border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs hover:shadow-xs ${
                  coupon.isActive ? 'border-gray-200' : 'border-dashed border-gray-300 bg-gray-50/70 opacity-80'
                }`}
              >
                {/* Left Info */}
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-black shrink-0 ${
                      coupon.isActive ? 'bg-blue-100 text-brand-orange' : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {coupon.discountType === 'percentage' ? (
                      <Percent className="w-6 h-6 stroke-[2.5]" />
                    ) : (
                      <Tag className="w-6 h-6 stroke-[2.5]" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black font-display uppercase tracking-wider text-gray-900 bg-gray-100 px-2 py-0.5 rounded-lg border border-gray-200">
                        {coupon.code}
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          coupon.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {coupon.firstOrderOnly && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          First Order Only
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-gray-800 mt-1">
                      {coupon.title || coupon.description}
                    </h4>

                    {/* Metadata chips */}
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500 flex-wrap">
                      <span>
                        <strong>Discount:</strong>{' '}
                        {coupon.discountType === 'percentage'
                          ? `${coupon.discountValue}% (Up to ₹${coupon.maxDiscountAmount || '∞'})`
                          : `Flat ₹${coupon.discountValue}`}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Min Order:</strong> ₹{coupon.minOrderAmount || 0}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Used:</strong> {coupon.usedCount || 0}
                        {coupon.totalUsageLimit ? ` / ${coupon.totalUsageLimit}` : ''}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Valid Till:</strong>{' '}
                        {coupon.expiryDate ? new Date(coupon.expiryDate).toLocaleDateString() : 'Unlimited'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(coupon)}
                    className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition text-xs cursor-pointer ${
                      coupon.isActive
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{coupon.isActive ? 'Deactivate' : 'Activate'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(coupon)}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer"
                    title="Edit coupon"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(coupon)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                    title="Delete coupon"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-gray-200 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-gray-100">
              <span className="p-2 rounded-xl bg-blue-100 text-brand-orange">
                <Ticket className="w-5 h-5 stroke-[2.5]" />
              </span>
              <div>
                <h3 className="text-base font-black text-gray-900 font-display">
                  {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Create New Customer Coupon'}
                </h3>
                <p className="text-[11px] text-gray-500">
                  Configure discount percentages, usage limits, and customer conditions.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Code & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FESTIVE50"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-black uppercase focus:outline-none focus:border-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Discount Type *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-brand-orange"
                  >
                    <option value="percentage">Percentage Discount (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Discount Value, Min Order, Max Discount */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Discount Value * ({formData.discountType === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 50"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Min Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 199"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 100"
                    value={formData.maxDiscountAmount}
                    onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </div>

              {/* Row 3: Title & Description */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Offer Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. 50% OFF up to ₹100"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold focus:outline-none focus:border-brand-orange"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Offer Description
                </label>
                <textarea
                  rows="2"
                  placeholder="Short description displayed on customer coupon ticket..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-orange"
                />
              </div>

              {/* Row 4: Dates & Limits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Total Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 5000"
                    value={formData.totalUsageLimit}
                    onChange={(e) => setFormData({ ...formData, totalUsageLimit: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Limit Per Customer
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 1"
                    value={formData.perCustomerUsageLimit}
                    onChange={(e) => setFormData({ ...formData, perCustomerUsageLimit: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              {/* Row 5: Eligibility & Restrictions */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.firstOrderOnly}
                    onChange={(e) => setFormData({ ...formData, firstOrderOnly: e.target.checked })}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span className="text-xs font-bold text-gray-800">
                    First Order Only (Valid only on the customer's very first order)
                  </span>
                </label>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Applicable Payment Methods (Comma separated: all, online_razorpay, cod, wallet)
                  </label>
                  <input
                    type="text"
                    placeholder="all"
                    value={formData.applicablePaymentMethods}
                    onChange={(e) => setFormData({ ...formData, applicablePaymentMethods: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white rounded-xl border border-gray-200 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Restrict to Selected Restaurants (Leave blank for all partner restaurants)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. res-1, res-burger-barn"
                    value={formData.applicableRestaurants}
                    onChange={(e) => setFormData({ ...formData, applicableRestaurants: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              {/* Row 6: Terms & Conditions */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Terms & Conditions (One condition per line)
                </label>
                <textarea
                  rows="3"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-mono"
                />
              </div>

              {/* Footer CTA */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-black text-white bg-brand-orange hover:bg-blue-950 transition shadow-sm"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingCoupon
                    ? 'Update Coupon'
                    : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCouponsSection;
