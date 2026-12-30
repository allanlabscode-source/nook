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

// Guarda una preferencia del panel.
function keep(key, text) {
  try { localStorage[key] = text; } catch {
    // <dev>
    save(key, text); // avisa que falta espacio
    // </dev>
  }
}

for (const r of document.querySelectorAll("[name=lang]")) {
  onLang(() => (r.checked = r.value === lang));
  r.onchange = () => {
    setLang(r.value);
    keep("lang", r.value);
  };
}

// Personalizar: quita del panel lo que no se usa. No cambia ningún ajuste.
const customBtn = document.getElementById("customBtn");
const customizable = [
  // <dev>
  ...[...document.querySelectorAll("nav button:not([data-tab=tweaks])")].map((b) => ["tab-" + b.dataset.tab, b, () => b.textContent]),
  ["adsSite", document.getElementById("adsSite"), () => tr("Permitir anuncios")],
  // </dev>
  ...Object.keys(DEFAULTS).map((k) => {
    const label = document.getElementById(k).closest("label");
    return [k, label.parentElement, () => label.textContent];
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
    keep("hiddenRows", JSON.stringify([...hiddenRows]));
    // <dev>
    countShown();
    // </dev>
  };
  const label = document.createElement("label");
  const text = new Text();
  onLang(() => (text.data = name()));
  label.append(box, text);
  const li = document.createElement("li");
  li.append(label);
  return li;
}));
function customText() {
  const on = document.body.classList.contains("customizing");
  customBtn.textContent = tr(on ? "Listo" : "Personalizar");
  // <dev>
  customBtn.title = customBtn.ariaLabel = customBtn.textContent; // cerrado es solo un icono
  document.querySelector(".brand").textContent = on ? tr("Personalizar") : "Nook Developer";
  // </dev>
}
// <dev>
function countShown() {
  const shown = customizable.filter(([key]) => !hiddenRows.has(key)).length;
  document.getElementById("shownCount").textContent = `${shown} ${tr("de")} ${customizable.length}`;
}
onLang(countShown);
// </dev>
onLang(customText);
customBtn.addEventListener("click", () => {
  const on = document.body.classList.toggle("customizing");
  document.getElementById("customize").hidden = !on;
  customText();
  customBtn.setAttribute("aria-expanded", on);
  // <dev>
  if (document.querySelector("nav .off[aria-current=true]")) show("tweaks"); // se ocultó la pestaña abierta
  // </dev>
});

// Sitio de la pestaña activa, o null en páginas internas.
const currentSite = (async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(tab?.url || "")) return null;
  const page = new URL(tab.url).hostname;
  return { tab, host: page, covers: (h) => page === h || page.endsWith("." + h) };
})();

// Pausa por sitio: los content scripts leen "paused"; la red usa una regla que deja pasar todo.
(async () => {
  const site = await currentSite;
  if (!site) return; // páginas internas: nada que pausar
  const { tab, host, covers } = site;
  const { paused } = await chrome.storage.local.get({ paused: [] });
  const isPaused = paused.some(covers);
  document.getElementById("host").textContent = document.getElementById("host").title = host.replace(/^www\./, "");
  onLang(() => (pause.textContent = tr(isPaused ? "Reactivar aquí" : "Pausar aquí")));
  pause.classList.toggle("on", isPaused);
  document.body.classList.toggle("paused", isPaused);
  document.getElementById("site").hidden = false;

  pause.addEventListener("click", async () => {
    pause.disabled = true;
    const next = isPaused ? paused.filter((h) => !covers(h)) : [...paused, host];
    await setSiteRules(...PAUSE_RULES, next);
    await chrome.storage.local.set({ paused: next });
    await chrome.tabs.reload(tab.id);
    window.close();
  });
})();
