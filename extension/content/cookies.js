// Oculta pop-ups de consentimiento, sus capas oscuras y restaura el scroll que bloquean.
// Nota: ocultar no equivale a rechazar formalmente el consentimiento.
nookStyle(
  "cookies",
  // gestores de cookies conocidos; nunca html ni body, aunque su clase calce
  ":is(#onetrust-banner-sdk,#onetrust-consent-sdk,#CybotCookiebotDialog," +
    "#cookiescript_injected,#cookie-law-info-bar,.cc-window,.cc-banner," +
    ".qc-cmp2-container,#usercentrics-root,.fc-consent-root," +
    "#didomi-popup,.didomi-popup-container,#truste-consent-track):not(html,body)," +
    // clases genéricas: también las usa el envoltorio de la página, que se reconoce por su contenido
    ":is(.cookie-notice,.cookie-consent,.cookie-banner," +
    "[id*='cookie-banner'],[class*='cookie-consent']:not([class*='has-cookie-consent'])," +
    "[role='dialog'][aria-label*='cookie' i]:not([aria-label*='recet' i],[aria-label*='recipe' i]))" +
    ":not(html,body,main,article,[role='main'],h1,:has(main,article,[role='main'],h1))" +
    "{display:none!important}" +
    // capas oscuras huérfanas que quedan bloqueando clics
    ":is(.onetrust-pc-dark-filter,#CybotCookiebotDialogBodyUnderlay,.cli-modal-backdrop," +
    ".fc-dialog-overlay,.qc-cmp-cleanslate .qc-cmp2-bg,.didomi-popup-backdrop," +
    ".truste_overlay,.cmp-overlay,.cookie-overlay,[class*='consent-backdrop']):not(html,body,:has(main,article,[role='main']))" +
    "{display:none!important;pointer-events:none!important}" +
    // scroll: solo se libera si lo bloqueó un gestor de cookies conocido.
    // Forzarlo en toda web rompe cabeceras sticky y apps como YouTube o Twitch.
    ":is(html,body)[style*='overflow: hidden']:has(#onetrust-banner-sdk,#CybotCookiebotDialog," +
    ".qc-cmp2-container,#usercentrics-root,.fc-consent-root,#didomi-popup,#truste-consent-track,.cc-window)" +
    "{overflow:visible!important}" +
    "body.didomi-popup-open,body.cli-barmodal-open,body.ot-overflow-hidden" +
    "{overflow:visible!important;position:static!important}",
  "nook-cookies"
);
