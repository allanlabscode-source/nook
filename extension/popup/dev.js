// Panel de la edición Developer: pestañas, anuncios por sitio, perfiles y herramientas.
const $ = (id) => document.getElementById(id);
const store = chrome.storage.local;
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

$("ver").prepend("Nook Developer ");
$("customize").append($("ver")); // la versión va al pie de Personalizar

// --- Pestañas ---
const tabs = [...document.querySelectorAll("nav button")];
function show(name) {
  for (const b of tabs) {
    const on = b.dataset.tab === name;
    b.setAttribute("aria-current", on);
    $("tab-" + b.dataset.tab).hidden = !on;
  }
  try { localStorage.tab = name; } catch {} // sin espacio, solo no se recuerda la pestaña
  if (name === "tools") listTables();
  if (name === "calc") $("calcIn").focus();
}

// --- Anuncios por sitio: la página queda sin bloqueo, pero con los demás tweaks ---
(async () => {
  const site = await currentSite;
  if (!site) return;
  const { tab, host, covers } = site;
  const { adsOff, paused } = await store.get({ adsOff: [], paused: [] });
  if (paused.some(covers)) return; // en pausa ya no se bloquea nada
  const off = adsOff.some(covers);
  const btn = $("adsSite");
  onLang(() => (btn.textContent = tr(off ? "Bloquear anuncios" : "Permitir anuncios")));
  btn.classList.toggle("on", off);
  btn.hidden = false;

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    const next = off ? adsOff.filter((h) => !covers(h)) : [...adsOff, host];
    await setSiteRules(...ADS_OFF_RULES, next);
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
    const count = KEYS.filter((k) => p.set[k]).length;
    const inUse = KEYS.every((k) => (p.set[k] ?? r[k]) === r[k]);
    n.textContent = (inUse ? tr("En uso") + ", " : "") + count + " " + tr(count === 1 ? "encendido" : "encendidos");
    use.append(n);
    use.setAttribute("aria-pressed", inUse);
    use.onclick = () => store.set(p.set);
    li.append(use, deleteButton(tr("perfil") + " " + p.name, async () => {
      if (!(await saveProfiles((all) => all.filter((x) => x.name !== p.name)))) return;
      notify("Perfil borrado", () => saveProfiles((all) => {
        let { name } = p;
        while (all.some((x) => sameName(x.name, name))) name += " (2)"; // se creó otro con ese nombre
        return [...all, { ...p, name }];
      }));
    }));
    return li;
  }));
  syncProfileForm(r.profiles);
}

// Devuelve false si no se pudo guardar.
async function saveProfiles(fn) {
  try {
    const { profiles } = await store.get({ profiles: [] });
    await store.set({ profiles: fn(profiles) });
    return true;
  } catch {
    notify("No se pudo guardar el perfil. Intenta de nuevo.");
    return false;
  }
}

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
function syncProfileForm(profiles) {
  const name = $("profileName").value.trim();
  $("profileSave").disabled = !name;
  $("profileSave").textContent = profiles.some((p) => sameName(p.name, name)) ? tr("Actualizar") : tr("Guardar");
}

$("profileName").addEventListener("input", async () => syncProfileForm((await store.get({ profiles: [] })).profiles));
$("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("profileName").value.trim();
  if (!name) return;
  const set = await store.get(DEFAULTS);
  const ok = await saveProfiles((all) => {
    const i = all.findIndex((p) => sameName(p.name, name));
    return i < 0 ? [...all, { name, set }] : all.with(i, { name, set });
  });
  if (!ok) return;
  $("profileName").value = "";
  renderProfiles();
  flash();
});

chrome.storage.onChanged.addListener((c, a) => {
  if (a !== "local") return;
  for (const k of KEYS) if (c[k]) $(k).checked = c[k].newValue;
  if (c.colors) renderColors();
  if (c.profiles || KEYS.some((k) => c[k])) renderProfiles();
});
onLang(renderProfiles);

// --- Tablas a CSV ---
// Se ejecuta dentro de la página, en cada marco. Sin índice: solo nombre y medidas. Con índice: las filas de esa tabla.
function readTables(index) {
  const clean = (c) => (c.innerText || "").replace(/\s+/g, " ").trim();
  const width = (tr) => [...tr.cells].reduce((n, c) => n + c.colSpan, 0);
  let tables = [...document.querySelectorAll("table:not([role=presentation], [role=none])")]
    .filter((t) => t.checkVisibility() && t.rows.length > 1 && [...t.rows].some((r) => width(r) > 1));
  const wrappers = new Set(); // tabla que solo envuelve a otras: repetiría sus datos
  for (const t of tables)
    for (let p = t.parentElement?.closest("table"); p; p = p.parentElement?.closest("table")) wrappers.add(p);
  tables = tables.filter((t) => !wrappers.has(t));

  if (index === undefined)
    return tables.map((t) => ({
      name: ((t.caption && clean(t.caption)) || [...t.rows[0].cells].map(clean).filter(Boolean).join(", ")).slice(0, 200),
      cols: [...t.rows].reduce((n, tr) => Math.max(n, width(tr)), 0),
      rows: t.rows.length
    }));

  const t = tables[index];
  if (!t) return null;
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
  const cols = grid.reduce((n, g) => Math.max(n, g.length), 0);
  return grid.map((g) => Array.from({ length: cols }, (_, i) => g[i] ?? ""));
}

function toCSV(rows, sep) {
  const cell = (v) => {
    // Una web podría colar una fórmula que Excel ejecutaría al abrir el archivo. Los números y teléfonos pasan.
    if (/^[=@]/.test(v) || (/^[+-]/.test(v) && !/^[+-][\d\s.,()%$-]*$/.test(v))) v = "'" + v;
    return v.includes(sep) || /["\n\r]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v;
  };
  return "\ufeff" + rows.map((r) => r.map(cell).join(sep)).join("\r\n") + "\r\n"; // BOM: tildes correctas en Excel
}

const FEW = 5; // con más tablas se muestran solo las más grandes
async function listTables() {
  const tab = await activeTab();
  let found = [];
  try {
    const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: readTables });
    found = res.flatMap((r) => (r.result || []).map((t, index) => ({ ...t, index, frameId: r.frameId })));
  } catch {} // chrome://, tienda de extensiones, visor de PDF: el navegador no deja leerlas
  $("tableEmpty").hidden = found.length > 0;
  $("tableCount").textContent = found.length + " " + tr(found.length === 1 ? "tabla" : "tablas");
  const size = (t) => t.rows * t.cols;
  const cut = found.map(size).sort((a, b) => b - a)[FEW - 1] ?? 0;
  let shown = 0;
  const extra = [];
  $("tableList").replaceChildren(...found.map((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pick";
    b.title = t.name;
    b.textContent = t.name || tr("Tabla") + " " + (i + 1);
    const n = document.createElement("small");
    n.textContent = `${t.rows} ${tr("filas")} × ${t.cols} ${tr("columnas")} · ${tr("descargar")}`;
    b.append(n);
    b.onclick = async () => {
      let rows;
      try {
        const [res] = await chrome.scripting.executeScript({
          target: { tabId: tab.id, frameIds: [t.frameId] }, func: readTables, args: [t.index]
        });
        rows = res.result;
      } catch {}
      if (!rows) return listTables(); // la página cambió: se vuelve a leer la lista
      const title = (tab.title || "tabla").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 50) || "tabla";
      download(`${title}-${i + 1}.csv`, "text/csv;charset=utf-8", toCSV(rows, $("csvSep").value));
    };
    const li = document.createElement("li");
    li.append(b);
    if (size(t) < cut || shown === FEW) extra.push(li);
    else shown++;
    return li;
  }));
  extra.forEach((li) => (li.hidden = true));
  $("tableMore").hidden = !extra.length;
  $("tableMore").textContent = `${tr("Ver las")} ${found.length} ${tr("tablas")}`;
  $("tableMore").onclick = () => {
    extra.forEach((li) => (li.hidden = false));
    $("tableMore").hidden = true;
  };
}
onLang(() => { if (!$("tab-tools").hidden) listTables(); });
$("csvSep").value = localStorage.csvSep || ";";
$("csvSep").addEventListener("change", () => save("csvSep", $("csvSep").value));

// --- Cuentagotas ---
// Corre en la página: el panel se cierra al elegir y se llevaría el resultado.
async function pickColor(copiedText, savedText) {
  // Si el panel se cierra con el cuentagotas ya abierto, el navegador lo cancela: primero, recuperar el foco.
  for (let i = 0; i < 40 && !document.hasFocus(); i++) await new Promise((r) => setTimeout(r, 25));
  let hex;
  try { hex = (await new EyeDropper().open()).sRGBHex.toUpperCase(); } catch { return; } // cancelado con Esc
  const { colors } = await chrome.storage.local.get({ colors: [] });
  await chrome.storage.local.set({ colors: [hex, ...colors.filter((c) => c !== hex)].slice(0, 8) });
  let copied = true;
  try { await navigator.clipboard.writeText(hex); } catch { copied = false; }
  const t = document.createElement("div");
  t.textContent = hex + " " + (copied ? copiedText : savedText);
  t.style.cssText =
    "all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;padding:10px 14px;border-radius:8px;" +
    `background:#111113;color:#ececf0;font:14px system-ui,sans-serif;border-left:14px solid ${hex}`;
  document.documentElement.append(t);
  setTimeout(() => t.remove(), 2500);
}

$("pick").addEventListener("click", async () => {
  const tab = await activeTab();
  // El navegador solo ofrece el cuentagotas en páginas seguras, y en algunas no deja entrar: se prueba antes de cerrar el panel.
  try {
    if (!/^https:/.test(tab?.url || "")) throw 0;
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => {} });
  } catch { return void ($("pickNote").hidden = false); }
  chrome.scripting.executeScript({ target: { tabId: tab.id }, func: pickColor, args: [tr("copiado"), tr("guardado en Nook")] });
  window.close();
});

async function renderColors() {
  const { colors } = await store.get({ colors: [] });
  $("colors").replaceChildren(...colors.map((hex) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.style.background = hex;
    b.title = b.ariaLabel = tr("Copiar") + " " + hex;
    b.onclick = async () => {
      await navigator.clipboard.writeText(hex);
      $("copied").textContent = hex + " " + tr("copiado");
    };
    return b;
  }));
}
onLang(() => { renderColors(); $("copied").textContent = ""; });

// --- Notas al lado ---
$("noteSide").addEventListener("click", async () => {
  const { windowId } = await activeTab();
  await chrome.sidePanel.open({ windowId });
  window.close();
});

// --- Color ---
const syncAccent = () => { $("accent").value = localStorage.accent || getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(); $("accentReset").hidden = !localStorage.accent; };
$("accent").addEventListener("input", () => { save("accent", $("accent").value); applyTheme(); syncAccent(); });
$("accentReset").addEventListener("click", () => { localStorage.removeItem("accent"); applyTheme(); syncAccent(); });
syncAccent();

// --- Imagen de fondo ---
let bgError = "";
async function isAnimated(file) {
  try {
    const d = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type });
    await d.tracks.ready;
    await d.completed;
    return d.tracks.selectedTrack.frameCount > 1;
  } catch { return false; }
}
// Se guarda reducida y recodificada: pesa poco, no lleva metadatos (ubicación, cámara) y no sale del navegador.
// Si es animada, además se guarda el archivo original, que es el que se ve.
const syncBg = () => {
  const { bg, bgAnim, contrast } = localStorage;
  $("bgClear").hidden = $("bgLine").hidden = !bg;
  $("bgAdjust").hidden = contrast === "1";
  $("bgPick").textContent = tr(bg ? "Cambiar" : "Elegir imagen");
  $("bgShow").value = localStorage.bgShow || 50;
  $("adjustNote").textContent = tr(bgError); // Ajustar tapa el aviso de Personalizar
  $("bgNote").textContent = tr(bgError
    || (bg && contrast === "1" ? "Alto contraste oculta la imagen." : "")
    || (bg && bgAnim && stillOnly.matches ? "Tu sistema tiene las animaciones reducidas: se ve fija." : ""));
};
$("bgPick").addEventListener("click", () => $("bgFile").click());
let queue = Promise.resolve(); // de a una y en orden: queda la última elegida
$("bgFile").addEventListener("change", () => {
  const file = $("bgFile").files[0];
  $("bgFile").value = "";
  if (file) queue = queue.then(() => useImage(file));
});
async function useImage(file) {
  bgError = "";
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = new OffscreenCanvas(Math.max(1, img.width * k), Math.max(1, img.height * k));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const ratio = img.width / img.height;
    img.close();
    const blob = await c.convertToBlob({ type: "image/webp", quality: 0.8 });
    const saved = save("bg", await new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = no;
      r.readAsDataURL(blob);
    }));
    if (saved) {
      localStorage.removeItem("bgAnim");
      const cache = await caches.open("nook");
      await cache.delete(ANIM);
      const animated = await isAnimated(file);
      if (animated && file.size > 10 * 1024 * 1024) bgError = "La animación pesa más de 10 MB: queda como imagen fija.";
      else if (animated) {
        await cache.put(ANIM, new Response(file));
        save("bgAnim", String(Date.now()));
      }
      save("bgFit", `${+ratio.toFixed(4)} 0.5 0.5 1`);
      applyTheme();
      if (localStorage.contrast !== "1") adjust(true);
    }
  } catch {
    bgError = "No se pudo usar esa imagen. Prueba con un JPG, PNG, WebP o GIF.";
  }
  applyTheme();
  syncBg();
}
$("bgClear").addEventListener("click", () => {
  for (const key of ["bg", "bgFit", "bgAnim"]) localStorage.removeItem(key);
  caches.delete("nook");
  bgError = "";
  applyTheme();
  syncBg();
});

// Ajustar: mover y acercar la imagen viendo el panel entero.
let fit = readFit();
const within = (n, min, max) => Math.min(max, Math.max(min, n));
function setFit(x, y, zoom) {
  fit = [fit[0], within(x, 0, 1), within(y, 0, 1), within(zoom, 0.3, 3)].map((n) => +n.toFixed(4));
  applyFit(fit);
  $("zoom").value = fit[3];
}
const saveFit = () => save("bgFit", fit.join(" "));
function adjust(on) {
  if (on) {
    fit = readFit();
    setFit(fit[1], fit[2], fit[3]);
  }
  document.body.classList.toggle("adjusting", on);
  $("adjust").hidden = !on;
  $(on ? "adjustArea" : "bgAdjust").focus();
}
// Mover: lo que sobra (o falta) entre la imagen y el panel es el recorrido posible.
function moveBy(dx, dy) {
  const box = $("bgImg").getBoundingClientRect(), img = $("bgImg").firstElementChild.getBoundingClientRect();
  const step = (d, room) => (Math.abs(room) < 1 ? 0 : d / room);
  setFit(fit[1] + step(dx, box.width - img.width), fit[2] + step(dy, box.height - img.height), fit[3]);
}
const zoomBy = (k) => { setFit(fit[1], fit[2], fit[3] * k); saveFit(); };
const area = $("adjustArea");
let from;
area.onpointerdown = (e) => { area.setPointerCapture(e.pointerId); from = e; };
area.onpointermove = (e) => { if (from) { moveBy(e.clientX - from.clientX, e.clientY - from.clientY); from = e; } };
area.onpointerup = area.onpointercancel = () => { from = null; saveFit(); };
area.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY / 500)); }, { passive: false });
area.onkeydown = (e) => {
  const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
  if (d) { e.preventDefault(); moveBy(...d); saveFit(); }
  else if (e.key === "+" || e.key === "-") zoomBy(e.key === "+" ? 1.1 : 1 / 1.1);
};
$("zoom").oninput = () => { setFit(fit[1], fit[2], +$("zoom").value); saveFit(); };
$("zoomIn").onclick = () => zoomBy(1.1);
$("zoomOut").onclick = () => zoomBy(1 / 1.1);
$("adjustReset").onclick = () => { setFit(0.5, 0.5, 1); saveFit(); };
$("adjustDone").onclick = () => adjust(false);
$("bgAdjust").onclick = () => adjust(true);
// Imagen guardada antes de la 2.8.0: falta su proporción.
if (localStorage.bg && !localStorage.bgFit) {
  const old = new Image();
  old.onload = () => { save("bgFit", `${+(old.width / old.height).toFixed(4)} 0.5 0.5 1`); applyFit(); };
  old.src = localStorage.bg;
}

$("bgShow").addEventListener("input", () => { save("bgShow", $("bgShow").value); applyTheme(); });
onLang(syncBg);

// --- Tamaño del panel ---
const SCALES = { "0.75": "Compacto", 1: "Normal", 1.25: "Cómodo", 1.5: "Grande" };
onLang(() => $("scales").replaceChildren(...Object.keys(SCALES).sort().map((v) => {
  const l = document.createElement("label");
  l.title = tr(SCALES[v]);
  const r = document.createElement("input");
  r.type = "radio";
  r.name = "scale";
  r.ariaLabel = tr(SCALES[v]);
  r.checked = (localStorage.scale || "1") === v;
  r.onchange = () => { save("scale", v); applyTheme(); };
  l.append(r, (lang === "en" ? v : v.replace(".", ",")) + "×");
  return l;
})));

// --- Forma de los interruptores ---
for (const r of document.querySelectorAll("[name=switch]")) {
  r.checked = r.value === (localStorage.switch || "arco");
  r.onchange = () => { save("switch", r.value); applyTheme(); };
}

$("contrast").checked = localStorage.contrast === "1";
$("contrast").addEventListener("change", () => {
  save("contrast", $("contrast").checked ? "1" : "0");
  applyTheme();
  syncBg();
});

for (const b of tabs) b.addEventListener("click", () => show(b.dataset.tab));
show(tabs.some((b) => b.dataset.tab === localStorage.tab && !b.classList.contains("off")) ? localStorage.tab : "tweaks");
