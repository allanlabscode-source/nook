const DEFAULTS = {
  adblock: true,
  ytclean: true,
  twclean: true,
  cookies: true,
  notif: true,
  cleanurls: true,
  videocontrol: false
};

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
  const cur = await chrome.storage.local.get(null);
  await chrome.storage.local.set({ ...DEFAULTS, ...cur });
  await chrome.storage.local.remove(["darkmode", "ytclean_legacy", "perf"]); // módulos retirados
  syncRulesets();
});

chrome.runtime.onStartup.addListener(syncRulesets);

chrome.storage.onChanged.addListener((c, area) => {
  if (area === "local" && (c.adblock || c.cleanurls)) syncRulesets();
});
