// Limpia parámetros de rastreo de las URLs que copias. Al navegar lo hace rules-urls.json.
(() => {
  let on = true;

  const PREFIX = /^(utm_|ga_|mc_|hsa_|_hs|pk_|mtm_|matomo_|at_|oly_)/i;
  const EXACT = new Set([
    "fbclid", "gclid", "gbraid", "wbraid", "msclkid", "dclid", "yclid", "twclid",
    "igshid", "mc_cid", "mc_eid", "s_kwcid", "ref_src", "ref_url", "icid",
    "vero_id", "_openstat", "spm", "scm", "cmpid", "campaign_id", "trk", "trkCampaign"
  ]);

  // "si" es rastreo solo en estos sitios; en otros puede ser un parámetro real.
  const SI_HOSTS = /(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/i;

  function cleanUrl(raw) {
    try {
      const url = new URL(raw);
      let changed = false;
      for (const k of [...url.searchParams.keys()]) {
        if (PREFIX.test(k) || EXACT.has(k.toLowerCase()) || (k === "si" && SI_HOSTS.test(url.hostname))) {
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

  nookSetting("cleanurls", true, (v) => (on = v));
})();
