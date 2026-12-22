// (Mundo aislado, todos los marcos) Lee el ajuste "autoplay" y se lo comunica a autoplay.js.
(() => {
  // En un iframe manda el sitio que se está visitando, no el del reproductor incrustado.
  let host = location.hostname;
  try { host = new URL([...location.ancestorOrigins].at(-1)).hostname; } catch {}
  const covers = (h) => host === h || host.endsWith("." + h);
  const exempt = ["youtube.com", "twitch.tv"].some(covers); // ahí se entra a ver video

  const read = () =>
    chrome.storage.local.get({ autoplay: true, paused: [] }, (r) => {
      const on = r.autoplay && !exempt && !r.paused.some(covers);
      document.documentElement.dataset.nookAutoplay = on ? "1" : "0";
      window.dispatchEvent(new CustomEvent("nook-autoplay", { detail: on }));
    });
  read();
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === "local" && (c.autoplay || c.paused)) read();
  });
})();
