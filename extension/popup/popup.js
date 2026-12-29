const pause = document.getElementById("pause");
const hiddenRows = new Set(JSON.parse(localStorage.hiddenRows || "[]"));

document.getElementById("ver").textContent = "v" + chrome.runtime.getManifest().version;

chrome.storage.local.get(DEFAULTS, (r) => {
  for (const key of Object.keys(DEFAULTS)) {
    const el = document.getElementById(key);
    el.checked = r[key];
    el.addEventListener("change", () => {
      chrome.storage.local.set({ [key]: el.checked });
    });
  }
});

// Personalizar: quita del panel lo que no se usa. No cambia ningún ajuste.
const customBtn = document.getElementById("customBtn");
const customizable = [
  // <dev>
  ...[...document.querySelectorAll("nav button:not([data-tab=tweaks])")].map((b) => ["tab-" + b.dataset.tab, b, b.textContent]),
  ["adsSite", document.getElementById("adsSite"), "Permitir anuncios"],
  // </dev>
  ...Object.keys(DEFAULTS).map((k) => {
    const label = document.getElementById(k).closest("label");
    return [k, label.parentElement, label.textContent];
  })
];
document.getElementById("customList").append(...customizable.map(([key, el, name]) => {
  el.classList.toggle("off", hiddenRows.has(key));
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = !hiddenRows.has(key);
  box.onchange = () => {
    el.classList.toggle("off", !box.checked);
    box.checked ? hiddenRows.delete(key) : hiddenRows.add(key);
    localStorage.hiddenRows = JSON.stringify([...hiddenRows]);
  };
  const label = document.createElement("label");
  label.append(box, name);
  const li = document.createElement("li");
  li.append(label);
  return li;
}));
customBtn.addEventListener("click", () => {
  const on = document.body.classList.toggle("customizing");
  document.getElementById("customize").hidden = !on;
  customBtn.textContent = on ? "Listo" : "Personalizar";
  customBtn.setAttribute("aria-expanded", on);
  // <dev>
  if (document.querySelector("nav .off[aria-current=true]")) show("tweaks"); // se ocultó la pestaña abierta
  // </dev>
});

// Pausa por sitio: los content scripts leen "paused"; la red usa una regla que deja pasar todo.
(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(tab?.url || "")) return; // páginas internas: nada que pausar
  const page = new URL(tab.url).hostname;
  const host = page.replace(/^www\./, "");
  const covers = (h) => page === h || page.endsWith("." + h);

  const { paused } = await chrome.storage.local.get({ paused: [] });
  const isPaused = paused.some(covers);
  document.getElementById("host").textContent = host;
  pause.textContent = isPaused ? "Reactivar Nook aquí" : "Pausar aquí";
  pause.classList.toggle("on", isPaused);
  document.body.classList.toggle("paused", isPaused);
  document.getElementById("site").hidden = false;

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
