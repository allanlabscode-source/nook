const DEFAULTS = {
  adblock: true,
  cookies: true,
  notif: true,
  perf: true,
  cleanurls: true,
  ytclean: true,
  twclean: true,
  videocontrol: false
};

const note = document.getElementById("notifNote");

chrome.storage.local.get(DEFAULTS, (r) => {
  for (const key of Object.keys(DEFAULTS)) {
    const el = document.getElementById(key);
    el.checked = r[key];
    el.addEventListener("change", () => {
      chrome.storage.local.set({ [key]: el.checked });
      if (key === "notif") syncNote();
    });
  }
  syncNote();
});

function syncNote() {
  note.hidden = !document.getElementById("notif").checked;
}
