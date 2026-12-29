// Ocultado de anuncios + colapso de los contenedores que solo los envuelven.
// Ligado al interruptor "adblock" (el bloqueo de red vive en rules.json).
nookStyle(
  "adblock",
  // unidades de anuncio de redes conocidas; nunca html ni body, aunque su clase calce
  ":is(ins.adsbygoogle,.adsbygoogle," +
    "iframe[src*='doubleclick'],iframe[src*='googlesyndication']," +
    "[id^='div-gpt-ad'],[id^='google_ads_iframe'],[id^='taboola-']," +
    "#taboola-below-article,.trc_related_container):not(html,body)," +
    // clases genéricas: también las usa el envoltorio de la página, que se reconoce por su contenido
    ":is(.ad-container,.ad-wrapper,.ad-slot,.ad-unit," +
    "[class*='advertisement']:not([class*='no-advertisement'],[class*='advertisement-policy']))" +
    ":not(html,body,main,[role='main'],h1,form,article:has(h2,p),:has(main,[role='main'],h1,article h2,article p,article~article))" +
    "{display:none!important}" +
    // colapso: solo si dentro no hay más elementos, y sin ocultarlo: puede ser el propio artículo o llevar texto suelto
    ":is(div,aside,section):has(>:is(ins.adsbygoogle,[id^='div-gpt-ad'],[id^='google_ads_iframe'],iframe[src*='doubleclick']))" +
    ":not(:has(>:not(ins.adsbygoogle,[id^='div-gpt-ad'],[id^='google_ads_iframe'],iframe[src*='doubleclick'],script,style,noscript)))" +
    "{margin:0!important;padding:0!important;height:auto!important;min-height:0!important}",
  "nook-cosmetic"
);
