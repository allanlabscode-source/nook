// Helpers compartidos. Se incluyen al inicio de cada bundle de content scripts (idempotente).
(() => {
  if (globalThis.nookSetting) return;

  const paused = (list) =>
    list.some((h) => location.hostname === h || location.hostname.endsWith("." + h));

  // Llama a cb(encendido) al cargar y en cada cambio. Un sitio en pausa cuenta como apagado.
  globalThis.nookSetting = (key, defaultOn, cb) => {
    const read = () =>
      chrome.storage.local.get({ [key]: defaultOn, paused: [] }, (r) => cb(r[key] && !paused(r.paused)));
    // <dev>
    // Sitio con anuncios permitidos: apaga solo el ajuste "adblock".
    if (key === "adblock") {
      const plain = cb;
      cb = (on) => chrome.storage.local.get({ adsOff: [] }, (r) => plain(on && !paused(r.adsOff)));
    }
    // </dev>
    read();
    chrome.storage.onChanged.addListener((c, a) => {
      if (a === "local" && (c[key] || c.paused || c.adsOff)) read();
    });
  };

  // Inyecta o retira una hoja de estilo según el ajuste.
  globalThis.nookStyle = (key, defaultOn, css, id) =>
    nookSetting(key, defaultOn, (on) => {
      const el = document.getElementById(id);
      if (on && !el) {
        const s = document.createElement("style");
        s.id = id;
        s.textContent = css;
        (document.head || document.documentElement).appendChild(s);
      } else if (!on && el) {
        el.remove();
      }
    });
})();
