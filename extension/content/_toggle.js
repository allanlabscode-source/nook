// Helpers compartidos por los scripts de página. Va después de defaults.js y antes que los demás.
// Una sola lectura de los ajustes y un solo aviso de cambios para todos los tweaks.
const nookSubs = [];
const nookAll = chrome.storage.local.get({ ...DEFAULTS, paused: [], adsOff: [] });

function nookNotify(sub, r) {
  const here = (list = []) => list.some((h) => location.hostname === h || location.hostname.endsWith("." + h));
  let on = r[sub.key] && !here(r.paused); // un sitio en pausa cuenta como apagado
  // <dev>
  if (sub.key === "adblock") on &&= !here(r.adsOff); // sitio con anuncios permitidos
  // </dev>
  if (on !== sub.on) sub.cb((sub.on = on));
}

// Llama a cb(encendido) al cargar y cada vez que cambia.
function nookSetting(key, cb) {
  const sub = { key, cb };
  nookSubs.push(sub);
  nookAll.then((r) => nookNotify(sub, r));
}

chrome.storage.onChanged.addListener(async (c, area) => {
  if (area !== "local") return;
  const r = await nookAll;
  for (const k in c) if (k in r) r[k] = c[k].newValue ?? DEFAULTS[k];
  nookSubs.forEach((sub) => nookNotify(sub, r));
});

// Inyecta o retira una hoja de estilo según el ajuste.
function nookStyle(key, css, id) {
  nookSetting(key, (on) => {
    document.getElementById(id)?.remove();
    if (!on) return;
    const s = document.createElement("style");
    s.id = id;
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  });
}
