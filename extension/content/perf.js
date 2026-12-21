// Rendimiento: carga diferida fuera del primer viewport + render diferido de bloques largos.
// No difiere las imágenes visibles al inicio, para no dañar el LCP.
(() => {
  let on = true;
  let obs = null;
  let seen = 0; // orden de aparición; las primeras suelen ser el hero/LCP

  function tune(el) {
    const tag = el.tagName;
    if (tag !== "IMG" && tag !== "IFRAME") return;
    if (tag === "IMG" && !el.hasAttribute("decoding")) el.decoding = "async";
    if (el.hasAttribute("loading")) return; // respeta lo que ya definió el sitio
    seen++;
    if (seen <= 3) return;
    const r = el.getBoundingClientRect();
    if (r.height && r.top < innerHeight) return; // ya está en pantalla
    el.loading = "lazy";
  }

  function scan(node) {
    if (node.tagName) tune(node);
    if (node.querySelectorAll) node.querySelectorAll("img,iframe").forEach(tune);
  }

  // Observer ligero: solo mira nodos añadidos y sale temprano si el módulo está apagado.
  // Sin debounce a propósito: retrasar el atributo lo volvería inútil.
  function start() {
    scan(document.documentElement);
    obs = new MutationObserver((muts) => {
      if (!on) return;
      for (const m of muts)
        for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    addEventListener("load", deferOffscreen, { once: true });
  }

  function stop() {
    if (obs) { obs.disconnect(); obs = null; }
  }

  // content-visibility solo en bloques largos y lejos de la pantalla.
  // contain-intrinsic-size se fija a la altura real medida: sin eso habría saltos de scroll.
  function deferOffscreen() {
    if (!on) return;
    const root = document.querySelector("main, article, #content") || document.body;
    if (!root) return;
    for (const el of root.children) {
      const r = el.getBoundingClientRect();
      if (r.height < 800 || r.top < innerHeight * 2) continue;
      const pos = getComputedStyle(el).position;
      if (pos === "sticky" || pos === "fixed") continue;
      el.style.containIntrinsicSize = Math.round(r.height) + "px";
      el.style.contentVisibility = "auto";
    }
  }

  chrome.storage.local.get({ perf: true }, (r) => { on = r.perf; if (on) start(); });
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === "local" && c.perf) { on = c.perf.newValue; on ? start() : stop(); }
  });
})();
