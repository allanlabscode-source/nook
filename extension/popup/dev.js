// Panel de la edición Developer: pestañas, anuncios por sitio, perfiles y herramientas.
const $ = (id) => document.getElementById(id);
const store = chrome.storage.local;
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
const isWeb = (tab) => /^https?:/.test(tab?.url || "");

// --- Pestañas ---
const tabs = [...document.querySelectorAll("nav button")];
function show(name) {
  for (const b of tabs) {
    const on = b.dataset.tab === name;
    b.setAttribute("aria-current", on);
    $("tab-" + b.dataset.tab).hidden = !on;
  }
  localStorage.tab = name;
  if (name === "tools") listTables();
  if (name === "calc") $("calcIn").focus();
}

// --- Anuncios por sitio: la página queda sin bloqueo, pero con los demás tweaks ---
(async () => {
  const tab = await activeTab();
  if (!isWeb(tab)) return;
  const page = new URL(tab.url).hostname;
  const host = page.replace(/^www\./, "");
  const covers = (h) => page === h || page.endsWith("." + h);
  const { adsOff, paused } = await store.get({ adsOff: [], paused: [] });
  if (paused.some(covers)) return; // en pausa ya no se bloquea nada
  const off = adsOff.some(covers);
  const btn = $("adsSite");
  btn.textContent = (off ? "Bloquear anuncios en " : "Permitir anuncios en ") + host;
  btn.classList.toggle("on", off);
  btn.hidden = false;

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    const next = off ? adsOff.filter((h) => !covers(h)) : [...adsOff, host];
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [2],
      addRules: next.length
        ? [{
            id: 2,
            priority: 10, // sobre el bloqueo (1-2), bajo la limpieza de enlaces (50)
            action: { type: "allowAllRequests" },
            condition: { requestDomains: next, resourceTypes: ["main_frame"] }
          }]
        : []
    });
    await store.set({ adsOff: next });
    await chrome.tabs.reload(tab.id);
    window.close();
  });
})();

// --- Perfiles: una foto de los interruptores ---
const KEYS = Object.keys(DEFAULTS);

async function renderProfiles() {
  const r = await store.get({ ...DEFAULTS, profiles: [] });
  $("profileEmpty").hidden = r.profiles.length > 0;
  $("profileList").replaceChildren(...r.profiles.map((p) => {
    const li = document.createElement("li");
    const use = document.createElement("button");
    use.type = "button";
    use.className = "pick";
    use.textContent = p.name;
    const n = document.createElement("small");
    n.textContent = KEYS.filter((k) => p.set[k]).length + " encendidos";
    use.append(n);
    use.setAttribute("aria-pressed", KEYS.every((k) => (p.set[k] ?? r[k]) === r[k]));
    use.onclick = () => store.set(p.set);
    const del = document.createElement("button");
    twoStep(del, "Borrar", () => saveProfiles((all) => all.filter((x) => x.name !== p.name)));
    li.append(use, del);
    return li;
  }));
  syncProfileForm(r.profiles);
}

async function saveProfiles(fn) {
  const { profiles } = await store.get({ profiles: [] });
  await store.set({ profiles: fn(profiles) });
}

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
function syncProfileForm(profiles) {
  const name = $("profileName").value.trim();
  $("profileSave").disabled = !name;
  $("profileSave").textContent = profiles.some((p) => sameName(p.name, name)) ? "Actualizar" : "Guardar";
}

$("profileName").addEventListener("input", async () => syncProfileForm((await store.get({ profiles: [] })).profiles));
$("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("profileName").value.trim();
  if (!name) return;
  const set = await store.get(DEFAULTS);
  await saveProfiles((all) => {
    const i = all.findIndex((p) => sameName(p.name, name));
    return i < 0 ? [...all, { name, set }] : all.with(i, { name, set });
  });
  $("profileName").value = "";
  renderProfiles();
});

chrome.storage.onChanged.addListener((c, a) => {
  if (a !== "local") return;
  for (const k of KEYS) if (c[k]) $(k).checked = c[k].newValue;
  if (c.notif) syncNote();
  if (c.colors) renderColors();
  if (c.profiles || KEYS.some((k) => c[k])) renderProfiles();
});
renderProfiles();

// --- Tablas a CSV ---
// Se ejecuta dentro de la página, en cada marco.
function readTables() {
  const clean = (c) => (c.innerText || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("table")]
    .filter((t) => t.checkVisibility())
    .map((t) => {
      const total = t.rows.length;
      const grid = Array.from({ length: total }, () => []);
      [...t.rows].forEach((tr, r) => {
        let c = 0;
        for (const cell of tr.cells) {
          while (grid[r][c] !== undefined) c++;
          const down = Math.min(cell.rowSpan || total, total - r); // rowspan=0: hasta el final
          for (let i = 0; i < down; i++)
            for (let j = 0; j < cell.colSpan; j++) grid[r + i][c + j] = i || j ? "" : clean(cell); // celda combinada: valor solo en la primera
          c += cell.colSpan;
        }
      });
      const cols = Math.max(0, ...grid.map((g) => g.length));
      const rows = grid.map((g) => Array.from({ length: cols }, (_, i) => g[i] ?? ""));
      return { name: (t.caption && clean(t.caption)) || rows[0]?.filter(Boolean).join(", ") || "", cols, rows };
    })
    .filter((t) => t.rows.length > 1 && t.cols > 1);
}

function toCSV(rows, sep) {
  const cell = (v) => {
    // Una web podría colar una fórmula que Excel ejecutaría al abrir el archivo. Los números y teléfonos pasan.
    if (/^[=@]/.test(v) || (/^[+-]/.test(v) && !/^[+-][\d\s.,()%$-]*$/.test(v))) v = "'" + v;
    return v.includes(sep) || /["\n\r]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v;
  };
  return "\ufeff" + rows.map((r) => r.map(cell).join(sep)).join("\r\n") + "\r\n"; // BOM: tildes correctas en Excel
}

async function listTables() {
  const tab = await activeTab();
  let found = [];
  try {
    const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: readTables });
    found = res.flatMap((r) => r.result || []);
  } catch {} // chrome://, tienda de extensiones, visor de PDF: el navegador no deja leerlas
  $("tableEmpty").hidden = found.length > 0;
  $("tableList").replaceChildren(...found.map((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pick";
    b.title = t.name;
    b.textContent = t.name || "Tabla " + (i + 1);
    const n = document.createElement("small");
    n.textContent = `${t.rows.length} filas × ${t.cols} columnas · descargar`;
    b.append(n);
    b.onclick = () => {
      const title = (tab.title || "tabla").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 50) || "tabla";
      download(`${title}-${i + 1}.csv`, "text/csv;charset=utf-8", toCSV(t.rows, $("csvSep").value));
    };
    const li = document.createElement("li");
    li.append(b);
    return li;
  }));
}
$("csvSep").value = localStorage.csvSep || ";";
$("csvSep").addEventListener("change", () => (localStorage.csvSep = $("csvSep").value));

// --- Cuentagotas ---
// Corre en la página: el panel se cierra al elegir y se llevaría el resultado.
async function pickColor() {
  // Si el panel se cierra con el cuentagotas ya abierto, el navegador lo cancela: primero, recuperar el foco.
  for (let i = 0; i < 40 && !document.hasFocus(); i++) await new Promise((r) => setTimeout(r, 25));
  let hex;
  try { hex = (await new EyeDropper().open()).sRGBHex.toUpperCase(); } catch { return; } // cancelado con Esc
  const { colors } = await chrome.storage.local.get({ colors: [] });
  await chrome.storage.local.set({ colors: [hex, ...colors.filter((c) => c !== hex)].slice(0, 8) });
  let copied = true;
  try { await navigator.clipboard.writeText(hex); } catch { copied = false; }
  const t = document.createElement("div");
  t.textContent = hex + (copied ? " copiado" : " guardado en Nook");
  t.style.cssText =
    "all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;padding:10px 14px;border-radius:8px;" +
    `background:#111113;color:#ececf0;font:14px system-ui,sans-serif;border-left:14px solid ${hex}`;
  document.documentElement.append(t);
  setTimeout(() => t.remove(), 2500);
}

$("pick").addEventListener("click", async () => {
  const tab = await activeTab();
  // El navegador solo ofrece el cuentagotas en páginas seguras.
  if (!/^https:/.test(tab?.url || "")) return void ($("pickNote").hidden = false);
  chrome.scripting.executeScript({ target: { tabId: tab.id }, func: pickColor });
  window.close();
});

async function renderColors() {
  const { colors } = await store.get({ colors: [] });
  $("colors").replaceChildren(...colors.map((hex) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.style.background = hex;
    b.title = b.ariaLabel = "Copiar " + hex;
    b.onclick = async () => {
      await navigator.clipboard.writeText(hex);
      $("copied").textContent = hex + " copiado";
    };
    return b;
  }));
}
renderColors();

// --- Notas al lado ---
$("noteSide").addEventListener("click", async () => {
  const { windowId } = await activeTab();
  await chrome.sidePanel.open({ windowId });
  window.close();
});

// --- Color y contraste ---
const ACCENTS = { Verde: "#10b981", Azul: "#3b82f6", Violeta: "#8b5cf6", Rosa: "#ec4899", Rojo: "#ef4444", Ámbar: "#f59e0b" };
$("accents").replaceChildren(...Object.entries(ACCENTS).map(([name, hex]) => {
  const r = document.createElement("input");
  r.type = "radio";
  r.name = "accent";
  r.className = "swatch";
  r.style.background = hex;
  r.title = r.ariaLabel = name;
  r.checked = (localStorage.accent || ACCENTS.Verde) === hex;
  r.onchange = () => { localStorage.accent = hex; applyTheme(); };
  return r;
}));

// --- Tamaño del panel ---
const SCALES = { "0.75": "Compacto", 1: "Normal", 1.25: "Cómodo", 1.5: "Grande" };
$("scales").replaceChildren(...Object.keys(SCALES).sort().map((v) => {
  const l = document.createElement("label");
  l.title = SCALES[v];
  const r = document.createElement("input");
  r.type = "radio";
  r.name = "scale";
  r.ariaLabel = SCALES[v];
  r.checked = (localStorage.scale || "1") === v;
  r.onchange = () => { localStorage.scale = v; applyTheme(); };
  l.append(r, v.replace(".", ",") + "×");
  return l;
}));

$("contrast").checked = localStorage.contrast === "1";
$("contrast").addEventListener("change", () => {
  localStorage.contrast = $("contrast").checked ? "1" : "0";
  applyTheme();
});

for (const b of tabs) b.addEventListener("click", () => show(b.dataset.tab));
show(tabs.some((b) => b.dataset.tab === localStorage.tab) ? localStorage.tab : "tweaks");
