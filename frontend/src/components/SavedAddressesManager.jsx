import React, { useState } from 'react';
import {
  Home,
  Briefcase,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Check,
  AlertCircle,
  ArrowLeft,
  User,
  Phone,
  Star
} from 'lucide-react';

export const SavedAddressesManager = ({
  addresses = [],
  selectedAddressId,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
  onUpdateAddress,
  onSetDefaultAddress
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    label: 'Home',
    recipientName: '',
    phoneNumber: '',
    flat: '',
    street: '',
    area: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: false
  });

  const [errors, setErrors] = useState({});

  const startAdd = () => {
    setFormData({
      label: 'Home',
      recipientName: 'Vignesh',
      phoneNumber: '+91 98765 43210',
      flat: '',
      street: '',
      area: '',
      landmark: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '',
      isDefault: addresses.length === 0
    });
    setErrors({});
    setEditId(null);
    setIsEditing(true);
  };

  const startEdit = (addr, e) => {
    e.stopPropagation();
    setFormData({
      label: addr.label || 'Home',
      recipientName: addr.recipientName || 'Vignesh',
      phoneNumber: addr.phoneNumber || '+91 98765 43210',
      flat: addr.flat || '',
      street: addr.street || '',
      area: addr.area || '',
      landmark: addr.landmark || '',
      city: addr.city || 'Bengaluru',
      state: addr.state || 'Karnataka',
      pincode: addr.pincode || '',
      isDefault: Boolean(addr.isDefault)
    });
    setErrors({});
    setEditId(addr.id);
    setIsEditing(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.recipientName.trim()) errs.recipientName = 'Recipient name is required';
    if (!formData.phoneNumber.trim()) errs.phoneNumber = 'Contact number is required';
    if (!formData.flat.trim()) errs.flat = 'House / Flat number is required';
    if (!formData.area.trim()) errs.area = 'Area / Locality is required';
    if (!formData.pincode.trim()) {
      errs.pincode = 'PIN code is required';
    } else if (!/^\d{6}$/.test(formData.pincode.trim())) {
      errs.pincode = 'Enter a valid 6-digit PIN code';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editId) {
      onUpdateAddress(editId, {
        ...formData,
        id: editId
      });
    } else {
      onSaveAddress({
        ...formData,
        id: `addr-${Date.now()}`
      });
    }
    setIsEditing(false);
    setEditId(null);
  };

  const getLabelIcon = (label) => {
    switch (label?.toLowerCase()) {
      case 'home':
        return <Home className="w-4 h-4 text-emerald-600" />;
      case 'work':
        return <Briefcase className="w-4 h-4 text-blue-900" />;
      default:
        return <MapPin className="w-4 h-4 text-amber-600" />;
    }
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="space-y-3.5 py-1 text-left">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Saved
          </button>
          <span className="text-xs font-black uppercase tracking-wider text-brand-orange">
            {editId ? 'Edit Address' : 'Add New Address'}
          </span>
        </div>

        {/* Address Label Selector */}
        <div>
          <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1.5">
            Address Label
          </label>
          <div className="flex gap-2">
            {['Home', 'Work', 'Other'].map((l) => (
              <button
                type="button"
                key={l}
                onClick={() => setFormData((p) => ({ ...p, label: l }))}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  formData.label === l
                    ? 'border-brand-orange bg-blue-50 text-brand-orange shadow-xs'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {getLabelIcon(l)}
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Recipient Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              Recipient Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. Vignesh"
                value={formData.recipientName}
                onChange={(e) => setFormData((p) => ({ ...p, recipientName: e.target.value }))}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange ${
                  errors.recipientName ? 'border-red-400 bg-red-50/40' : 'border-gray-200'
                }`}
              />
            </div>
            {errors.recipientName && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.recipientName}
              </p>
            )}
          </div>

          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              Contact Phone <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={formData.phoneNumber}
                onChange={(e) => setFormData((p) => ({ ...p, phoneNumber: e.target.value }))}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange ${
                  errors.phoneNumber ? 'border-red-400 bg-red-50/40' : 'border-gray-200'
                }`}
              />
            </div>
            {errors.phoneNumber && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.phoneNumber}
              </p>
            )}
          </div>
        </div>

        {/* Flat / House No */}
        <div>
          <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
            Complete House / Flat / Block No. <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Flat 301, Sunshine Residency"
            value={formData.flat}
            onChange={(e) => setFormData((p) => ({ ...p, flat: e.target.value }))}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange ${
              errors.flat ? 'border-red-400 bg-red-50/40' : 'border-gray-200'
            }`}
          />
          {errors.flat && (
            <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.flat}
            </p>
          )}
        </div>

        {/* Street & Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              Street / Road / Lane
            </label>
            <input
              type="text"
              placeholder="e.g. 12th Main Road"
              value={formData.street}
              onChange={(e) => setFormData((p) => ({ ...p, street: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              Area / Locality <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Indiranagar"
              value={formData.area}
              onChange={(e) => setFormData((p) => ({ ...p, area: e.target.value }))}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange ${
                errors.area ? 'border-red-400 bg-red-50/40' : 'border-gray-200'
              }`}
            />
            {errors.area && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.area}
              </p>
            )}
          </div>
        </div>

        {/* Landmark & PIN code */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              Nearby Landmark
            </label>
            <input
              type="text"
              placeholder="e.g. Near Corner House Ice Cream"
              value={formData.landmark}
              onChange={(e) => setFormData((p) => ({ ...p, landmark: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1">
              PIN Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              maxLength={6}
              placeholder="e.g. 560038"
              value={formData.pincode}
              onChange={(e) => setFormData((p) => ({ ...p, pincode: e.target.value }))}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-orange ${
                errors.pincode ? 'border-red-400 bg-red-50/40' : 'border-gray-200'
              }`}
            />
            {errors.pincode && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.pincode}
              </p>
            )}
          </div>
        </div>

        {/* Default Address Checkbox */}
        <div className="pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) => setFormData((p) => ({ ...p, isDefault: e.target.checked }))}
              className="w-4 h-4 text-brand-orange rounded focus:ring-brand-orange"
            />
            <span className="text-xs font-bold text-gray-700">Set as default delivery address</span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-xs transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm shadow-md transition active:scale-[0.98] cursor-pointer"
          >
            {editId ? 'Save Changes' : 'Save Delivery Address'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-3">
      {/* Add New Address Button */}
      <button
        onClick={startAdd}
        className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl border-2 border-dashed border-blue-300 hover:border-brand-orange bg-blue-50/50 hover:bg-blue-50 text-brand-orange font-bold text-xs sm:text-sm transition active:scale-[0.99] cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Add New Delivery Address
      </button>

      {/* Saved Addresses List */}
      <div className="space-y-2.5 max-h-72 overflow-y-auto no-scrollbar pr-1">
        {addresses.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold">No saved addresses yet.</p>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Add your Home or Work address for 1-tap checkout.
            </p>
          </div>
        ) : (
          addresses.map((addr) => {
            const isSelected = selectedAddressId === addr.id;

            return (
              <div
                key={addr.id}
                onClick={() => onSelectAddress(addr)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative text-left active:scale-[0.99] ${
                  isSelected
                    ? 'border-brand-orange bg-blue-50/60 shadow-sm'
                    : 'border-gray-200 hover:border-blue-200 hover:bg-gray-50/60 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                      {getLabelIcon(addr.label)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-gray-900 block leading-tight">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-full inline-block">
                            Default
                          </span>
                        )}
                      </div>
                      {addr.recipientName && (
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          {addr.recipientName} • {addr.phoneNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions: Set Default, Edit, Delete */}
                  <div className="flex items-center gap-1">
                    {!addr.isDefault && onSetDefaultAddress && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetDefaultAddress(addr.id);
                        }}
                        className="text-[10px] font-bold text-gray-500 hover:text-brand-orange px-2 py-1 rounded-lg hover:bg-blue-50 transition cursor-pointer"
                        title="Set as default address"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={(e) => startEdit(addr, e)}
                      className="w-7 h-7 rounded-lg hover:bg-gray-200/80 text-gray-500 hover:text-gray-800 flex items-center justify-center transition cursor-pointer"
                      title="Edit address"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteAddress(addr.id);
                      }}
                      className="w-7 h-7 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-600 flex items-center justify-center transition cursor-pointer"
                      title="Delete address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-brand-orange text-white flex items-center justify-center ml-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-2 text-[11px] sm:text-xs text-gray-600 leading-relaxed pl-9">
                  <p className="font-semibold text-gray-800">
                    {addr.flat}{addr.street ? `, ${addr.street}` : ''}
                  </p>
                  <p className="text-gray-500">
                    {addr.area}, {addr.city} - {addr.pincode}
                  </p>
                  {addr.landmark && (
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Landmark: {addr.landmark}
                    </p>
                  )}
                </div>

                {/* Deliver to this address CTA */}
                <div className="mt-2.5 pt-2 border-t border-gray-100/80 flex justify-end pl-9">
                  <span className="text-[11px] font-bold text-brand-orange hover:underline">
                    {isSelected ? '✓ Currently Selected' : 'Deliver to this address →'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SavedAddressesManager;
