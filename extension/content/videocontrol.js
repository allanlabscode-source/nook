// Control universal de <video>: Alt+1/2/3/4 = 1x / 1.25x / 1.5x / 2x, Alt+P = Picture-in-Picture.
// Apagado por defecto. Sin overlay ni DOM inyectado: cero coste si no se usa.
(() => {
  let on = false;
  const SPEEDS = { 1: 1, 2: 1.25, 3: 1.5, 4: 2 };

  function pick() {
    const vids = document.querySelectorAll("video");
    if (!vids.length) return null; // no hay video en la página: nada que hacer
    let best = null;
    for (const v of vids) {
      if (!v.paused) return v;
      const h = v.getBoundingClientRect().height;
      if (h > 100 && (!best || h > best.getBoundingClientRect().height)) best = v;
    }
    return best || vids[0];
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (!on || !e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;

      const k = e.key.toLowerCase();
      const speed = SPEEDS[k];
      if (!speed && k !== "p") return;

      const v = pick();
      if (!v) return;
      e.preventDefault();

      if (k === "p") {
        if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
        else if (v.requestPictureInPicture) v.requestPictureInPicture().catch(() => {});
      } else {
        v.playbackRate = speed;
      }
    },
    true
  );

  chrome.storage.local.get({ videocontrol: false }, (r) => (on = r.videocontrol));
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === "local" && c.videocontrol) on = c.videocontrol.newValue;
  });
})();
