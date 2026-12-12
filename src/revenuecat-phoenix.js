// Phoenix Test-only RevenueCat native adapter. No purchase or entitlement mutation API here.
// Requires an authenticated Phoenix Test Supabase user UUID before configuration.
// Test Store products are not equivalent to production store billing.
import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';

const TEST_KEY = __BECOMING_REVENUECAT_TEST_KEY__;
let configuredUserId = null;
let initializing = null;

async function configureForUser(userId) {
  if (!Capacitor.isNativePlatform()) return { available: false, reason: 'native-only' };
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(userId || ''))) {
    throw new Error('A signed-in test user UUID is required for RevenueCat.');
  }
  if (initializing) await initializing;
  if (configuredUserId === userId) return { available: true, configured: true };
  if (configuredUserId) {
    await Purchases.logIn({ appUserID: userId });
    configuredUserId = userId;
    return { available: true, configured: true };
  }
  initializing = (async () => {
    await Purchases.setLogLevel({ level: LOG_LEVEL.WARN });
    await Purchases.configure({ apiKey: TEST_KEY, appUserID: userId });
    configuredUserId = userId;
  })();
  try { await initializing; } finally { initializing = null; }
  return { available: true, configured: true };
}

async function inspectMonthlyOffering(userId) {
  const state = await configureForUser(userId);
  if (!state.available) return state;
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  return {
    available: true,
    offeringIdentifier: current?.identifier ?? null,
    monthlyAvailable: Boolean(current?.availablePackages?.some(p => p.identifier === '$rc_monthly')),
    // NO purchase methods exposed until sandbox lifecycle and entitlement rules are verified.
    purchasesEnabled: false
  };
}
window.becomingRevenueCatTest = Object.freeze({ configureForUser, inspectMonthlyOffering, purchasesEnabled: false });
