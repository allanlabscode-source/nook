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
      const t = e.composedPath()[0]; // dentro de un shadow DOM, e.target no es el campo real
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;

      const pip = e.code === "KeyP";
      const speed = SPEEDS[e.code.replace("Digit", "")]; // por tecla física: en Mac, Alt+1 escribe "¡"
      if (!speed && !pip) return;

      const v = pick();
      if (!v) return;
      e.preventDefault();

      if (pip) {
        if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
        else if (v.requestPictureInPicture) v.requestPictureInPicture().catch(() => {});
      } else {
        v.playbackRate = speed;
      }
    },
    true
  );

  nookSetting("videocontrol", false, (v) => (on = v));
})();
