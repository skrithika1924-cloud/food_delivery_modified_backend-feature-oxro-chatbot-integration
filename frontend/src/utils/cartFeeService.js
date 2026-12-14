/**
 * OXRO – Small Cart Fee Structure
 * 
 * - Below ₹50:     ₹20 small cart fee
 * - ₹50–₹69:       ₹15 small cart fee
 * - ₹70–₹98:       ₹10 small cart fee
 * - ₹99 and above: No small cart fee (₹0)
 * 
 * The small cart fee is calculated automatically based on the customer's cart value
 * and displayed separately from delivery charges. Once the cart value reaches ₹99,
 * the fee is removed automatically.
 */

export const calculateSmallCartFee = (cartValue) => {
  const value = Math.max(0, Number(cartValue) || 0);
  if (value === 0 || value >= 99) return 0;
  if (value < 50) return 20;
  if (value <= 69) return 15;
  if (value <= 98) return 10;
  return 0;
};

export const getSmallCartFeeTier = (cartValue) => {
  const value = Math.max(0, Number(cartValue) || 0);
  if (value === 0 || value >= 99) return null;
  if (value < 50) return { label: 'Below ₹50', fee: 20, diffToFree: Math.max(0, 99 - value) };
  if (value <= 69) return { label: '₹50–₹69', fee: 15, diffToFree: Math.max(0, 99 - value) };
  if (value <= 98) return { label: '₹70–₹98', fee: 10, diffToFree: Math.max(0, 99 - value) };
  return null;
};

export default calculateSmallCartFee;
