// (Mundo MAIN) Limpia parámetros de rastreo de las URLs que copias, también con los botones "Copiar enlace".
// Al navegar lo hace rules-urls.json.
(() => {
  // Activo hasta que page-ctrl.js (mundo aislado) diga lo contrario.
  let on = document.documentElement.dataset.nookCleanurls !== "0";
  window.addEventListener("nook-cleanurls", (e) => (on = e.detail));

  // Prefijos que solo usa una herramienta de medición. Los cortos (ga_, pk_, at_, mc_) van con nombre completo:
  // algo como "pk_id" puede ser del sitio.
  const TRACK = /^((utm|hsa|mtm|matomo|oly)_.+|_hs.+|ga_(source|medium|term|content|campaign|place)|mc_[ce]id|pk_(campaign|kwd|keyword|source|medium|content|cid)|at_(medium|campaign|campaign_type|format|ptr_name|link_\w+|custom\d+))$/i;
  const EXACT = new Set([
    "fbclid", "gclid", "gbraid", "wbraid", "msclkid", "dclid", "yclid", "twclid", "ttclid",
    "igshid", "s_kwcid", "ref_src", "ref_url", "icid",
    "vero_id", "_openstat", "spm", "scm", "cmpid", "trk", "trkcampaign" // en minúsculas: así se comparan
  ]);

  // "si" es rastreo solo en estos sitios; en otros puede ser un parámetro real.
  const SI_HOSTS = /(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/i;

  // Quita parámetros sin reescribir el resto: recodificarlo puede invalidar enlaces firmados.
  function cleanUrl(raw, inText) {
    const [, base, query, hash] = raw.match(/^([^?#]*)\?([^#]*)(.*)$/) || [];
    if (!query) return null;
    let host;
    try { host = new URL(raw).hostname; } catch { return null; }
    const si = SI_HOSTS.test(host);
    const all = query.split("&");
    const keep = all.filter((p, i) => {
      if (inText && i === all.length - 1 && /[,;|]/.test(p)) return true; // lo que sigue al separador puede ser otro dato, no parte del enlace
      const k = p.split("=")[0];
      return !(TRACK.test(k) || EXACT.has(k.toLowerCase()) || (k === "si" && si));
    });
    return keep.length === all.length ? null : base + (keep.length ? "?" + keep.join("&") : "") + hash;
  }

  const URLS = /https?:\/\/(?:[^\s<>"'`()[\]«»“”‘’…,;|]|[,;|](?!https?:)|'(?=[\w%&=])|\((?:[^\s<>"`()]|\([^\s<>"`()]*\))*\)|\[[^\s<>"`[\]]*\])+(?<![.,;:!?|*])/g;

  function cleanText(text) {
    let changed = false;
    // Un paréntesis o corchete es del enlace solo si cierra dentro de él, y un apóstrofo, si el enlace sigue.
    // El punto o la coma final es de la frase, y tras una coma, punto y coma o barra puede empezar otro enlace.
    // shortcut: admite paréntesis dentro de paréntesis, no un tercer nivel; ampliar si aparece un enlace real así.
    const out = text.replace(URLS, (m) => {
      const c = cleanUrl(m, true);
      if (c) { changed = true; return c; }
      return m;
    });
    return changed ? out : null;
  }

  // Copia de lo seleccionado con su formato (negritas, enlaces, tablas) y los enlaces ya limpios.
  // shortcut: del estilo solo conserva negrita, cursiva y espacios; colores y tamaños se pierden.
  function cleanHtml(range) {
    const doc = document.implementation.createHTMLDocument(""); // inerte: no carga imágenes ni ejecuta nada
    const build = (n) => {
      if (!range.intersectsNode(n)) return "";
      if (n.nodeType === Node.TEXT_NODE) {
        const end = n === range.endContainer ? range.endOffset : n.length;
        const text = n.data.slice(n === range.startContainer ? range.startOffset : 0, end);
        return cleanText(text) ?? text;
      }
      if (n.nodeType !== Node.ELEMENT_NODE || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(n.tagName)) return "";
      const css = getComputedStyle(n);
      if (css.display === "none" || css.visibility === "hidden" || css.userSelect === "none") return "";
      const el = doc.importNode(n, false);
      if (n.hasAttribute("href") && n.href) el.setAttribute("href", cleanUrl(String(n.href)) ?? n.href);
      if (n.hasAttribute("src") && n.src) el.setAttribute("src", n.src);
      const outer = n.parentElement && getComputedStyle(n.parentElement);
      for (const p of ["font-weight", "font-style", "white-space"])
        if (outer && css.getPropertyValue(p) !== outer.getPropertyValue(p)) el.style.setProperty(p, css.getPropertyValue(p));
      el.append(...[...n.childNodes].map(build));
      return el;
    };
    let root = range.commonAncestorContainer;
    if (root.nodeType !== Node.ELEMENT_NODE) root = root.parentElement;
    if (!root) return null;
    if (/^(THEAD|TBODY|TFOOT|TR)$/.test(root.tagName)) root = root.closest("table");
    for (let p = root; p; p = p.parentElement) if (/^(A|B|STRONG|I|EM|U|S|CODE|PRE|H[1-6])$/.test(p.tagName)) root = p;
    const out = doc.createElement("div");
    out.append(build(root));
    return /^(HTML|BODY)$/.test(root.tagName) ? out.firstElementChild?.innerHTML : out.innerHTML;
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
      const field = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
      const html = !field && sel.rangeCount && cleanHtml(sel.getRangeAt(0));
      if (html) e.clipboardData.setData("text/html", html);
      e.preventDefault();
    },
    true
  );

  // Botones "Copiar enlace": solo si lo copiado es un enlace y nada más; un texto o código no se toca.
  const clip = window.Clipboard?.prototype; // no existe en páginas http
  if (clip) {
    const write = clip.writeText;
    clip.writeText = function (...args) {
      if (on && /^\s*https?:\/\/\S+\s*$/.test(args[0])) args[0] = cleanUrl(String(args[0]).trim()) ?? args[0];
      return write.apply(this, args);
    };
  }
})();
