const DEFAULTS = {
  adblock: true,
  cookies: true,
  notif: true,
  cleanurls: true,
  ytclean: true,
  twclean: true,
  videocontrol: false
};

const note = document.getElementById("notifNote");
const pause = document.getElementById("pause");

document.getElementById("ver").textContent = "v" + chrome.runtime.getManifest().version;

chrome.storage.local.get(DEFAULTS, (r) => {
  for (const key of Object.keys(DEFAULTS)) {
    const el = document.getElementById(key);
    el.checked = r[key];
    el.addEventListener("change", () => {
      chrome.storage.local.set({ [key]: el.checked });
      if (key === "notif") syncNote();
    });
  }
  syncNote();
});

function syncNote() {
  note.hidden = !document.getElementById("notif").checked;
}

// Pausa por sitio: los content scripts leen "paused"; la red usa una regla que deja pasar todo.
(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(tab?.url || "")) return; // páginas internas: nada que pausar
  const page = new URL(tab.url).hostname;
  const host = page.replace(/^www\./, "");
  const covers = (h) => page === h || page.endsWith("." + h);

  const { paused } = await chrome.storage.local.get({ paused: [] });
  const isPaused = paused.some(covers);
  pause.textContent = (isPaused ? "Reactivar en " : "Pausar en ") + host;
  pause.classList.toggle("on", isPaused);
  pause.hidden = false;

  pause.addEventListener("click", async () => {
    pause.disabled = true;
    const next = isPaused ? paused.filter((h) => !covers(h)) : [...paused, host];
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [1],
      addRules: next.length
        ? [{
            id: 1,
            priority: 100,
            action: { type: "allowAllRequests" },
            condition: { requestDomains: next, resourceTypes: ["main_frame"] }
          }]
        : []
    });
    await chrome.storage.local.set({ paused: next });
    await chrome.tabs.reload(tab.id);
    window.close();
  });
})();
