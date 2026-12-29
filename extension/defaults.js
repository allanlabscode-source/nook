// Valores por defecto de cada tweak. Lo cargan background.js y el panel.
const DEFAULTS = {
  // <dev>
  autoplay: true,
  counter: true,
  // </dev>
  adblock: true,
  cookies: true,
  notif: true,
  cleanurls: true,
  // <pro>
  ytclean: true,
  twclean: true,
  search: true,
  floating: false,
  motion: false,
  videocontrol: false
  // </pro>
};

// Reglas de red que dejan pasar todo en esos sitios. Usa los id "id" e "id + 2".
// La segunda es necesaria: el navegador a veces pide recursos antes de aplicar allowAllRequests a la página.
function setSiteRules(id, priority, hosts) {
  return chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [id, id + 2],
    addRules: hosts.length
      ? [
          { id, priority, action: { type: "allowAllRequests" }, condition: { requestDomains: hosts, resourceTypes: ["main_frame"] } },
          { id: id + 2, priority, action: { type: "allow" }, condition: { initiatorDomains: hosts } }
        ]
      : []
  });
}
const PAUSE_RULES = [1, 100];
const ADS_OFF_RULES = [2, 10]; // sobre el bloqueo (1-2), bajo la limpieza de enlaces (50)
