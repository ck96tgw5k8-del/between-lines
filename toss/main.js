import { Ads, SafeArea, Screen, Storage, graniteEvent } from "@apps-in-toss/web-framework";
import settings from "./settings.json";

const storeKeys = ["between-lines-records-v1", "between-lines-draft-v1"];

// Saving: the page writes to localStorage at once. Toss storage keeps a second copy,
// because a phone can clear a web view's localStorage.
const pending = new Map();
let saveTimer;

function flushSaves() {
  clearTimeout(saveTimer);
  for (const [key, text] of pending) {
    pending.delete(key);
    Storage.setItem(key, text).catch(error => console.error("Could not copy to Toss storage.", error));
  }
}
function onSave(key, text) {
  pending.set(key, text);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSaves, 800);
}
async function restoreSaves() {
  for (const key of storeKeys) {
    if (localStorage.getItem(key) !== null) continue;
    const text = await Storage.getItem(key);
    if (text) localStorage.setItem(key, text);
  }
}

// Ads: one banner at the bottom of the browsing screens, none while writing.
// A build has no ads until settings.json holds a real ad group ID from the Toss console.
const adGroupId = settings.bannerAdGroupId || (import.meta.env.DEV ? "ait-ad-test-banner-id" : "");
let adsReady = false;
let currentView = "home";
let banner = null;

function showBanner() {
  banner?.destroy();
  banner = null;
  document.querySelectorAll(".ad-slot").forEach(slot => slot.replaceChildren());
  const slot = document.querySelector(`[data-ad="${currentView}"]`);
  if (!adsReady || !slot) return;
  const target = slot.appendChild(document.createElement("div"));
  const hide = () => target.remove();
  try {
    banner = Ads.attachBanner(adGroupId, target, {
      theme: "light",
      variant: "card",
      callbacks: { onNoFill: hide, onAdFailedToRender: hide },
    });
  } catch (error) {
    console.error("Could not show the ad.", error);
    hide();
  }
}
function onView(view) {
  if (view === currentView && banner) return;
  currentView = view;
  showBanner();
}
function startAds() {
  if (!adGroupId) return;
  if (!Ads.initializeBanner.isSupported() || !Ads.attachBanner.isSupported()) return;
  Ads.initializeBanner({
    callbacks: {
      onInitialized: () => { adsReady = true; showBanner(); },
      onInitializationFailed: error => console.error("Ads are unavailable.", error),
    },
  });
}

function applySafeArea({ bottom }) {
  document.documentElement.style.setProperty("--safe-bottom", `${bottom}px`);
}

// Anything Toss-specific may fail on an old Toss app. The writing tool must still open.
async function attempt(label, task) {
  try { await task(); }
  catch (error) { console.error(`${label} is unavailable.`, error); }
}

await attempt("Toss storage", () => Promise.race([
  restoreSaves(),
  new Promise((_, reject) => setTimeout(() => reject(new Error("Timed out.")), 3000)),
]));
window.startApp({ onSave, onView });
document.addEventListener("visibilitychange", () => { if (document.hidden) flushSaves(); });
window.addEventListener("pagehide", flushSaves);
attempt("Safe area", () => {
  applySafeArea(SafeArea.get());
  SafeArea.subscribe({ onEvent: applySafeArea });
});
attempt("Back button", () => graniteEvent.addEventListener("backEvent", {
  onEvent: () => { if (!window.goBack()) Screen.close(); },
  onError: error => console.error("Back button failed.", error),
}));
attempt("Ads", startAds);
