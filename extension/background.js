importScripts("defaults.js");

// Ajuste → conjunto de reglas de red que enciende.
const RULESETS = { adblock: "ads", cleanurls: "urls" };

async function syncRulesets() {
  const s = await chrome.storage.local.get({ adblock: true, cleanurls: true });
  const ids = (on) => Object.keys(RULESETS).filter((k) => s[k] === on).map((k) => RULESETS[k]);
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ids(true),
    disableRulesetIds: ids(false)
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const cur = await chrome.storage.local.get({ ...DEFAULTS, paused: [], adsOff: [] });
  await chrome.storage.local.set(cur);
  await chrome.storage.local.remove(["darkmode", "ytclean_legacy", "perf"]); // módulos retirados
  // Rehace las reglas por sitio: pueden venir de otra versión o edición.
  await setSiteRules(...PAUSE_RULES, cur.paused);
  let adsOff = [];
  // <dev>
  adsOff = cur.adsOff;
  // </dev>
  await setSiteRules(...ADS_OFF_RULES, adsOff);
  syncRulesets();
});

chrome.runtime.onStartup.addListener(syncRulesets);

chrome.storage.onChanged.addListener((c, area) => {
  if (area === "local" && (c.adblock || c.cleanurls)) syncRulesets();
});

// <dev>
// Contador en el icono: lo lleva el navegador, por pestaña. Nook no ve qué se bloqueó.
async function syncCounter() {
  const { counter } = await chrome.storage.local.get({ counter: true });
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: counter });
  await chrome.action.setBadgeBackgroundColor({ color: "#3a3a42" });
  await chrome.action.setBadgeTextColor({ color: "#ffffff" });
}
chrome.runtime.onInstalled.addListener(syncCounter);
chrome.runtime.onStartup.addListener(syncCounter);
chrome.storage.onChanged.addListener((c, area) => {
  if (area === "local" && c.counter) syncCounter();
});
// </dev>
