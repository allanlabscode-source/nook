// (Mundo aislado) Lee el ajuste "notif" y se lo comunica al script del mundo MAIN.
nookSetting("notif", true, (on) => {
  document.documentElement.dataset.nookNotif = on ? "1" : "0";
  window.dispatchEvent(new CustomEvent("nook-notif", { detail: on }));
});
