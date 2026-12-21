// (Mundo aislado) Lee el ajuste "notif" y se lo comunica al script del mundo MAIN.
(() => {
  function push(on) {
    document.documentElement.dataset.nookNotif = on ? "1" : "0";
    window.dispatchEvent(new CustomEvent("nook-notif", { detail: on }));
  }
  chrome.storage.local.get({ notif: true }, (r) => push(r.notif));
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === "local" && c.notif) push(c.notif.newValue);
  });
})();
