// (Mundo MAIN) Bloquea el aviso "¿permitir notificaciones?" sin romper sitios que ya lo tienen.
// requestPermission devuelve el permiso actual sin mostrar el diálogo.
(() => {
  if (!window.Notification) return;
  let orig;
  try { orig = Notification.requestPermission.bind(Notification); } catch (e) { return; }

  const silent = function (cb) {
    const cur = Notification.permission; // no revoca permisos ya concedidos
    if (typeof cb === "function") cb(cur);
    return Promise.resolve(cur);
  };

  // Suscribirse a avisos push abre el mismo diálogo si el permiso aún no se decide.
  const push = window.PushManager?.prototype;
  const subscribe = push?.subscribe;
  const silentPush = function (...args) {
    if (Notification.permission === "default")
      return Promise.reject(new DOMException("Registration failed - permission denied", "NotAllowedError"));
    return subscribe.apply(this, args);
  };

  function apply(on) {
    try { Notification.requestPermission = on ? silent : orig; } catch (e) {}
    if (push) push.subscribe = on ? silentPush : subscribe;
  }

  // Por defecto activo; page-ctrl.js (mundo aislado) lo corrige si el interruptor está en OFF.
  apply(document.documentElement.dataset.nookNotif !== "0");
  window.addEventListener("nook-notif", (e) => apply(e.detail), false);
})();
