// Oculta pop-ups de consentimiento, sus capas oscuras y restaura el scroll que bloquean.
// Nota: ocultar no equivale a rechazar formalmente el consentimiento.
nookStyle(
  "cookies",
  true,
  // banners
  "#onetrust-banner-sdk,#onetrust-consent-sdk,#CybotCookiebotDialog," +
    "#cookiescript_injected,#cookie-law-info-bar,.cc-window,.cc-banner," +
    ".qc-cmp2-container,#usercentrics-root,.fc-consent-root," +
    "#didomi-popup,.didomi-popup-container,#truste-consent-track," +
    ".cookie-notice,.cookie-consent,.cookie-banner," +
    "[id*='cookie-banner'],[class*='cookie-consent'],[role='dialog'][aria-label*='cookie' i]" +
    "{display:none!important}" +
    // capas oscuras huérfanas que quedan bloqueando clics
    ".onetrust-pc-dark-filter,#CybotCookiebotDialogBodyUnderlay,.cli-modal-backdrop," +
    ".fc-dialog-overlay,.qc-cmp-cleanslate .qc-cmp2-bg,.didomi-popup-backdrop," +
    ".truste_overlay,.cmp-overlay,.cookie-overlay,[class*='consent-backdrop']" +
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
