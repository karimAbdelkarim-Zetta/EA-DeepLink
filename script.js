// MyBeacon Employee App - Deep Link Testing Script

// Configuration
const CONFIG = {
  android: {
    scheme: "mybeaconemployeeapp://home",
    store: "https://play.google.com/store/apps/details?id=com.mybeaconconnect",
    package: "com.mybeaconconnect"
  },
  ios: {
    link: "https://api.stage.my.beaconconnect.app/iosApp",
    store: "https://apps.apple.com/app/id6596729662"
  },
  timeouts: { android: 800, ios: 1500, cleanup: 3000 }
};

// Device detection
const ua = navigator.userAgent || navigator.vendor;
const isAndroid = /android/i.test(ua);
const isIOS = /iPhone|iPad|iPod/i.test(ua);
const isChrome = /Chrome\/\d+/.test(ua);

// Navigation state
let fallbackTimer = null;
let hasNavigated = false;

const clearFallback = () => {
  if (fallbackTimer) clearTimeout(fallbackTimer);
  fallbackTimer = null;
  document.removeEventListener("visibilitychange", onVisibilityChange);
  document.removeEventListener("beforeunload", onBeforeUnload);
};

const onVisibilityChange = () => {
  if (document.hidden && !hasNavigated) {
    hasNavigated = true;
    clearFallback();
  }
};

const onBeforeUnload = () => {
  hasNavigated = true;
  clearFallback();
};

// Android handler
const handleAndroid = () => {
  document.addEventListener("visibilitychange", onVisibilityChange);
  document.addEventListener("beforeunload", onBeforeUnload);

  if (isChrome) {
    const intent = `intent://home#Intent;scheme=mybeaconemployeeapp;package=${CONFIG.android.package};S.browser_fallback_url=${encodeURIComponent(CONFIG.android.store)};end`;
    window.location.replace(intent);
  } else {
    window.location.replace(CONFIG.android.scheme);
    fallbackTimer = setTimeout(() => {
      if (!hasNavigated) window.location.replace(CONFIG.android.store);
    }, CONFIG.timeouts.android);
  }
};

// iOS handler
const handleIOS = () => {
  let appOpened = false;
  
  // Create hidden iframe
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, { display: "none", width: "0px", height: "0px" });
  document.body.appendChild(iframe);
  
  // Setup link and click
  const link = iframe.appendChild(document.createElement("a"));
  Object.assign(link, { href: CONFIG.ios.link, target: "_self" });
  link.click();

  const cleanup = () => {
    if (document.body.contains(iframe)) document.body.removeChild(iframe);
  };

  // Visibility change handler
  const onIOSVisibilityChange = () => {
    if (document.hidden && !appOpened) {
      appOpened = true;
      clearFallback();
      cleanup();
    }
  };

  document.addEventListener("visibilitychange", onIOSVisibilityChange);

  // Fallback to App Store
  fallbackTimer = setTimeout(() => {
    if (!appOpened) {
      cleanup();
      window.location.replace(CONFIG.ios.store);
    }
  }, CONFIG.timeouts.ios);

  // Cleanup iframe
  setTimeout(cleanup, CONFIG.timeouts.cleanup);
};

// Main function
function redirectToAppOrStore() {
  if (isAndroid) handleAndroid();
  else if (isIOS) handleIOS();
}
