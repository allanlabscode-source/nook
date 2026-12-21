// Helper compartido: inyecta/retira una hoja de estilo según un interruptor de storage.
// Se incluye al inicio de cada bundle de content scripts (es idempotente).
(() => {
  if (globalThis.nookStyle) return;

  globalThis.nookStyle = function (key, defaultOn, css, id) {
    function apply(on) {
      const el = document.getElementById(id);
      if (on && !el) {
        const s = document.createElement("style");
        s.id = id;
        s.textContent = css;
        (document.head || document.documentElement).appendChild(s);
      } else if (!on && el) {
        el.remove();
      }
    }
    chrome.storage.local.get({ [key]: defaultOn }, (r) => apply(r[key]));
    chrome.storage.onChanged.addListener((c, a) => {
      if (a === "local" && c[key]) apply(c[key].newValue);
    });
  };
})();
