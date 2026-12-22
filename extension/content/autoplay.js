// (Mundo MAIN, todos los marcos) Un video o audio solo arranca si la persona acaba de interactuar.
// Responde como el propio navegador cuando bloquea el autoplay, un caso que los sitios ya manejan.
// shortcut: no ve videos con atributo autoplay dentro de shadow DOM; ampliar si aparece un sitio real.
(() => {
  const known = document.documentElement?.dataset.nookAutoplay;
  let on = known ? known === "1" : null; // null: el ajuste aún no ha llegado
  let settle;
  const ready = new Promise((r) => (settle = r));
  window.addEventListener("nook-autoplay", (e) => { on = e.detail; settle(); });

  const allowed = new WeakSet(); // ya lo inició la persona: puede reanudarse solo
  const play = HTMLMediaElement.prototype.play;

  function may(el) {
    if (allowed.has(el)) return true;
    if (el.srcObject instanceof MediaStream) return true; // videollamadas y cámara
    if (el instanceof HTMLAudioElement && !el.isConnected) return true; // tonos de aviso
    if (!navigator.userActivation.isActive) return false;
    allowed.add(el);
    return true;
  }

  HTMLMediaElement.prototype.play = function () {
    if (on === false || may(this)) return play.call(this);
    if (on === null) return ready.then(() => this.play());
    return Promise.reject(new DOMException("play() requires a user gesture.", "NotAllowedError"));
  };

  // El atributo autoplay no pasa por play().
  document.addEventListener("play", (e) => {
    const el = e.target;
    const stop = () => {
      if (!on || may(el)) return;
      el.autoplay = false;
      el.pause();
    };
    on === null ? ready.then(stop) : stop();
  }, true);
})();
