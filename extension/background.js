const DEFAULTS = {
  adblock: true,
  ytclean: true,
  twclean: true,
  cookies: true,
  notif: true,
  perf: true,
  cleanurls: true,
  videocontrol: false
};

// Enciende/apaga el bloqueo de red (reglas estáticas) según el ajuste "adblock".
function applyAdblock(on) {
  chrome.declarativeNetRequest.updateEnabledRulesets(
    on ? { enableRulesetIds: ["ads"] } : { disableRulesetIds: ["ads"] }
  );
}

async function syncFromStorage() {
  const { adblock } = await chrome.storage.local.get({ adblock: true });
  applyAdblock(adblock);
}

chrome.runtime.onInstalled.addListener(async () => {
  const cur = await chrome.storage.local.get(null);
  await chrome.storage.local.set({ ...DEFAULTS, ...cur });
  await chrome.storage.local.remove(["darkmode", "ytclean_legacy"]); // módulos retirados en v2
  syncFromStorage();
});

chrome.runtime.onStartup.addListener(syncFromStorage);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.adblock) applyAdblock(changes.adblock.newValue);
});
