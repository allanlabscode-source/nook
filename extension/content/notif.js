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

  function apply(on) {
    try { Notification.requestPermission = on ? silent : orig; } catch (e) {}
  }

  // Por defecto activo; notif-ctrl.js (mundo aislado) lo corrige si el interruptor está en OFF.
  apply(document.documentElement.dataset.nookNotif !== "0");
  window.addEventListener("nook-notif", (e) => apply(e.detail), false);
})();
