// Ocultado de anuncios + colapso de los contenedores que solo los envuelven.
// Ligado al interruptor "adblock" (el bloqueo de red vive en rules.json).
nookStyle(
  "adblock",
  true,
  // unidades de anuncio
  "ins.adsbygoogle,.adsbygoogle," +
    "iframe[src*='doubleclick'],iframe[src*='googlesyndication']," +
    "[id^='div-gpt-ad'],[id^='google_ads_iframe'],[id^='taboola-']," +
    "#taboola-below-article,.trc_related_container," +
    ".ad-container,.ad-wrapper,.ad-slot,.ad-unit,[class*='advertisement']" +
    "{display:none!important}" +
    // colapso: el envoltorio que solo contiene un anuncio no debe dejar hueco
    "div:has(>ins.adsbygoogle),div:has(>[id^='div-gpt-ad'])," +
    "div:has(>[id^='google_ads_iframe']),div:has(>iframe[src*='doubleclick'])," +
    "aside:has(>ins.adsbygoogle),section:has(>ins.adsbygoogle)" +
    "{display:none!important;margin:0!important;padding:0!important;min-height:0!important}",
  "nook-cosmetic"
);
