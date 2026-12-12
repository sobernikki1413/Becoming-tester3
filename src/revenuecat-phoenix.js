// RevenueCat Phoenix Test adapter: native-only account identity, read-only offering inspection.
// No payments or membership access grants. The app's existing backend remains authoritative.
import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';

const TEST_KEY = __BECOMING_REVENUECAT_TEST_KEY__;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const native = Capacitor.isNativePlatform();
let configuredUserId = null;
let sdkConfigured = false;
let currentAuthUserId = null;
let taskQueue = Promise.resolve();

function schedule(task) {
  const result = taskQueue.then(task);
  // A failed SDK call must not poison later sign-ins/outs.
  taskQueue = result.catch(() => {});
  return result;
}

async function identify(userId) {
  if (!UUID.test(String(userId || ''))) throw Error('A valid signed-in Phoenix Test account is required');
  if (!native) return { available: false, reason: 'native-only' };
  if (!sdkConfigured) {
    await Purchases.setLogLevel({ level: LOG_LEVEL.WARN });
    await Purchases.configure({ apiKey: TEST_KEY, appUserID: userId });
    sdkConfigured = true;
    configuredUserId = userId;
  } else if (configuredUserId !== userId) {
    await Purchases.logIn({ appUserID: userId });
    configuredUserId = userId;
  }
  return { available: true, configured: true };
}

// Only the authenticated UI can request identity transitions. Do not infer identity from local storage.
function signedIn(userId) {
  currentAuthUserId = userId;
  return schedule(async () => {
    if (currentAuthUserId !== userId) return { available: native, skipped: true };
    const state = await identify(userId);
    // If the account was signed out while the SDK awaited the network, hide it again.
    if (native && currentAuthUserId !== userId && configuredUserId === userId) {
      await Purchases.logOut();
      configuredUserId = null;
    }
    return state;
  });
}
function signedOut() {
  currentAuthUserId = null;
  return schedule(async () => {
    if (!native || !sdkConfigured || !configuredUserId) return { available: native };
    await Purchases.logOut();
    configuredUserId = null;
    return { available: true, signedOut: true };
  });
}
async function inspectMonthlyOffering(userId) {
  if (currentAuthUserId !== userId) throw Error('Account mismatch; cannot inspect purchase offering');
  return schedule(async () => {
    if (currentAuthUserId !== userId) throw Error('Account changed');
    const state = await identify(userId);
    if (!state.available) return state;
    const offerings = await Purchases.getOfferings();
    if (currentAuthUserId !== userId) throw Error('Account changed while loading offering');
    return {
      available: true,
      offeringIdentifier: offerings.current?.identifier ?? null,
      monthlyAvailable: Boolean(offerings.current?.availablePackages?.some(p => p.identifier === '$rc_monthly')),
      purchasesEnabled: false
    };
  });
}

window.addEventListener('becoming:billing-account-in', event => {
  signedIn(event.detail?.userId).catch(() => {
    // Billing tests are optional; never block sign-in or expose member records.
    console.warn('Phoenix RevenueCat Test Store account setup unavailable');
  });
});
window.addEventListener('becoming:billing-account-out', () => {
  signedOut().catch(() => console.warn('Phoenix RevenueCat Test Store sign-out unavailable'));
});
window.becomingRevenueCatTest = Object.freeze({ inspectMonthlyOffering, purchasesEnabled: false });
