// (Mundo aislado) Lee ajustes y se los comunica a los scripts del mundo MAIN: notif.js y cleanurls.js.
for (const key of ["notif", "cleanurls"])
  nookSetting(key, true, (on) => {
    document.documentElement.dataset["nook" + key[0].toUpperCase() + key.slice(1)] = on ? "1" : "0";
    window.dispatchEvent(new CustomEvent("nook-" + key, { detail: on }));
  });
