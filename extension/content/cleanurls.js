// Limpia parámetros de rastreo de las URLs que copias. Sin permisos de historial ni tabs.
(() => {
  let on = true;

  const PREFIX = /^(utm_|ga_|mc_|hsa_|_hs|pk_|mtm_|matomo_|at_|oly_)/i;
  const EXACT = new Set([
    "fbclid", "gclid", "gbraid", "wbraid", "msclkid", "dclid", "yclid", "twclid",
    "igshid", "mc_cid", "mc_eid", "si", "s_kwcid", "ref_src", "ref_url", "icid",
    "vero_id", "_openstat", "spm", "scm", "cmpid", "campaign_id", "trk", "trkCampaign"
  ]);

  function cleanUrl(raw) {
    try {
      const url = new URL(raw);
      let changed = false;
      for (const k of [...url.searchParams.keys()]) {
        if (PREFIX.test(k) || EXACT.has(k.toLowerCase())) {
          url.searchParams.delete(k);
          changed = true;
        }
      }
      return changed ? url.toString() : null;
    } catch {
      return null;
    }
  }

  function cleanText(text) {
    let changed = false;
    const out = text.replace(/https?:\/\/[^\s<>"'`)\]]+/g, (m) => {
      const c = cleanUrl(m);
      if (c) { changed = true; return c; }
      return m;
    });
    return changed ? out : null;
  }

  document.addEventListener(
    "copy",
    (e) => {
      if (!on || !e.clipboardData) return;
      const sel = getSelection();
      const text = sel && sel.toString();
      if (!text) return;
      const cleaned = cleanText(text);
      if (!cleaned) return; // sin parámetros de rastreo: no tocamos el portapapeles
      e.clipboardData.setData("text/plain", cleaned);
      e.preventDefault();
    },
    true
  );

  chrome.storage.local.get({ cleanurls: true }, (r) => (on = r.cleanurls));
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === "local" && c.cleanurls) on = c.cleanurls.newValue;
  });
})();
