// Limpieza de YouTube: botones redundantes, Shorts, ruido del reproductor, mixes y promos.
nookStyle(
  "ytclean",
  true,
  // --- barra del reproductor: botones redundantes ---
  ".ytp-size-button,.ytp-miniplayer-button,.ytp-remote-button," +
    // el botón entero, no solo su contenido: si no, queda un hueco de 48px que aún recibe clics
    ".ytp-autonav-toggle,.ytp-button:has(>.ytp-autonav-toggle-button-container)," +
    "button.ytp-button[aria-label*='Cast'],button.ytp-button[aria-label*='Transmitir']" +
    "{display:none!important}" +
    // --- modo ambiente (resplandor tras el video) ---
    "#cinematics,ytd-watch-flexy #cinematics,.ytp-ambient-bottom-layer" +
    "{display:none!important;opacity:0!important}" +
    // --- ruido dentro del player: pantallas finales, tarjetas, marca de agua, promos ---
    ".ytp-ce-element,.ytp-endscreen-content,.html5-endscreen," +
    ".ytp-watermark,.iv-branding,.ytp-suggested-action," +
    ".ytp-cards-teaser,.iv-promo,.annotation" +
    "{display:none!important}" +
    // --- Shorts: estantes, feed y barra lateral ---
    "ytd-rich-shelf-renderer[is-shorts],ytd-reel-shelf-renderer," +
    "ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])," +
    "ytd-video-renderer:has(a[href^='/shorts'])," +
    "ytd-rich-item-renderer:has(a[href^='/shorts'])," +
    "ytd-guide-entry-renderer:has(a[href^='/shorts'],a[title='Shorts']:not([href]))," + // el del menú no lleva href
    "ytd-mini-guide-entry-renderer[aria-label='Shorts']" +
    "{display:none!important}" +
    // --- mixes automáticos ---
    "ytd-radio-renderer,ytd-compact-radio-renderer," +
    "yt-lockup-view-model:has(a[href*='list=RD'])" +
    "{display:none!important}" +
    // --- anuncios y badges promocionales del feed ---
    "ytd-promoted-sparkles-web-renderer,ytd-promoted-video-renderer," +
    "ytd-display-ad-renderer,ytd-ad-slot-renderer,ytd-in-feed-ad-layout-renderer," +
    "ytd-statement-banner-renderer,#masthead-ad,.badge-style-type-ad," +
    "ytd-badge-supported-renderer[aria-label*='Promo' i]" +
    "{display:none!important}" +
    // --- la celda entera de lo anterior: si solo se oculta el contenido, queda un hueco en la portada ---
    "ytd-rich-item-renderer:has(ytd-ad-slot-renderer,ytd-in-feed-ad-layout-renderer,ytd-display-ad-renderer," +
    "ytd-radio-renderer,yt-lockup-view-model a[href*='list=RD'])," +
    "ytd-rich-section-renderer:has(ytd-statement-banner-renderer)" +
    "{display:none!important}" +
    // YouTube da un margen extra al primer video de cada fila; al correrse los videos, ese margen rompería la fila
    "ytd-rich-grid-renderer>#contents{padding-left:calc(var(--ytd-rich-grid-gutter-margin,0px) - var(--ytd-rich-grid-item-margin,16px)/2)!important}" +
    "ytd-rich-grid-renderer>#contents>ytd-rich-item-renderer[is-in-first-column]" +
    "{margin-left:calc(var(--ytd-rich-grid-item-margin,16px)/2)!important}" +
    // --- botones promocionales bajo el video (Gracias/Clip/Descargar) ---
    "ytd-watch-metadata ytd-download-button-renderer," +
    "ytd-watch-metadata yt-button-view-model:has(button[aria-label*='Clip' i])," +
    "ytd-watch-metadata yt-button-view-model:has(button[aria-label*='Thanks' i])," +
    "ytd-watch-metadata yt-button-view-model:has(button[aria-label*='Gracias' i])," +
    "ytd-watch-metadata yt-button-view-model:has(button[aria-label*='Download' i])," +
    "ytd-watch-metadata yt-button-view-model:has(button[aria-label*='Descargar' i])," +
    "ytd-watch-metadata ytd-button-renderer:has(button[aria-label*='Clip' i])," +
    "ytd-watch-metadata ytd-button-renderer:has(button[aria-label*='Gracias' i])" +
    "{display:none!important}",
  "nook-youtube"
);
