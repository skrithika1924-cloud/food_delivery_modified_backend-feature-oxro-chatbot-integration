import { initializeCouponStore } from './couponsStore.js';
import { initializeOrdersStore } from './ordersStore.js';
import { initializeUserStore } from './userStore.js';
import { initializeWalletStore } from './walletStore.js';
import { initializeOtpStore } from '../services/otpService.js';
import { initializeDineoutBookings } from '../routes/dineoutRoutes.js';
import { initializeDiscoveryStore } from './discoveryStore.js';

let initialization;

export function initializeStores() {
  if (!initialization) {
    initialization = Promise.all([
      initializeCouponStore(),
      initializeOrdersStore(),
      initializeUserStore(),
      initializeWalletStore(),
      initializeOtpStore(),
      initializeDineoutBookings(),
      initializeDiscoveryStore()
    ]).then(() => undefined);
  }
  return initialization;
}
