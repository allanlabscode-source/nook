// Limpieza de Twitch: promos de chat y laterales, overlays del player y carruseles del directorio.
// Limitación: los anuncios pre-roll del stream NO se bloquean por DOM/CSS.
nookStyle(
  "twclean",
  true,
  // --- chat y laterales: subs, regalos, Drops, Prime Loot, eventos patrocinados ---
  "[data-test-selector='gift-banner'],[data-test-selector='sub-banner']," +
    ".community-highlight-stack,.community-highlight," +
    // contenedor completo de Prime Loot; el icono suelto es el fallback
    ".top-nav__prime,[data-a-target='prime-offers-icon']," +
    ".prime-offers,[data-a-target='drops-notification'],.drops-campaign," +
    "[data-test-selector='celebration-banner'],[data-test-selector='chat-rules-banner']," +
    "[data-a-target='sponsored-header'],.sponsored-header" +
    "{display:none!important}" +
    // --- reproductor: overlays de extensiones encima del video ---
    // acotado al reproductor: los paneles de extensiones bajo el stream usan la misma clase
    ".video-player .extension-view,.extension-taskbar,.extension-overlay," +
    "[data-a-target='extensions-overlay'],[data-test-selector='extensions-video-overlay']," +
    ".video-player__overlay .extensions-dock__layout" +
    "{display:none!important;pointer-events:none!important}" +
    // --- directorio: carruseles promocionales y categorías patrocinadas ---
    "[data-a-target='front-page-carousel'],.front-page-carousel," +
    "[data-a-target='promotional-callout'],.promotional-callout," +
    "[data-test-selector='sponsored-category']" +
    "{display:none!important}",
  "nook-twitch"
);
