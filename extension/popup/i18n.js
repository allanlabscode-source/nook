// Idioma del panel. El texto de origen es el español; aquí va solo su versión en inglés.
// Cada edición lleva únicamente sus textos: build.py quita los bloques que no usa.
const EN = {
  "Personalizar": "Customize",
  "Listo": "Done",
  "Idioma": "Language",
  "Qué se ve en el panel": "What the panel shows",
  "Lo que ocultes sigue funcionando igual.": "Whatever you hide keeps working the same.",
  "Pausar aquí": "Pause here",
  "Reactivar aquí": "Resume here",
  "Apaga Nook solo en este sitio y recarga la página": "Turns Nook off on this site only and reloads the page",
  "Anuncios": "Ads",
  "Bloqueo de red y ocultado de anuncios": "Blocks ads at the network level and hides them",
  "Oculta banners de consentimiento y restaura el scroll": "Hides consent banners and restores scrolling",
  "Notificaciones": "Notifications",
  "Evita el diálogo de permiso de notificaciones": "Prevents the notification permission prompt",
  "Enlaces": "Links",
  "Quita utm_, fbclid, gclid y similares al abrir y copiar enlaces": "Removes utm_, fbclid, gclid and the like when opening and copying links",
  // <pro>
  "Shorts, pantallas finales, mixes y botones promocionales": "Shorts, end screens, mixes and promotional buttons",
  "Promos de chat, overlays del player y carruseles": "Chat promos, player overlays and carousels",
  "Búsqueda": "Search",
  "Oculta los resultados patrocinados de Google y Bing": "Hides sponsored results on Google and Bing",
  "Flotantes": "Floating",
  "Oculta burbujas de chat de soporte y el aviso de inicio de sesión con Google": "Hides support chat bubbles and the Google sign-in prompt",
  "Movimiento": "Motion",
  "Las animaciones de las páginas saltan al final": "Page animations jump to the end",
  "Alt+1/2/3/4 velocidad · Alt+P Picture-in-Picture": "Alt+1/2/3/4 speed · Alt+P Picture-in-Picture",
  // </pro>
  // <dev>
  "Los videos y audios no arrancan hasta que haces clic. YouTube y Twitch quedan fuera": "Videos and audio don't start until you click. YouTube and Twitch are excluded",
  "Contador": "Counter",
  "Muestra en el icono cuántas peticiones se bloquearon en la página": "Shows on the icon how many requests were blocked on the page",
  "Permitir anuncios": "Allow ads",
  "Bloquear anuncios": "Block ads",
  "Apaga solo el bloqueo de anuncios en este sitio y recarga la página": "Turns off only ad blocking on this site and reloads the page",
  // Apariencia
  "Tamaño": "Size",
  "de": "of",
  "Volver al verde": "Back to green",
  "Imagen de fondo": "Background image",
  "Quitar": "Remove",
  "Elegir imagen": "Choose image",
  "Cambiar": "Change",
  "Visibilidad del fondo": "Background visibility",
  "No se pudo usar esa imagen. Prueba con un JPG, PNG, WebP o GIF.": "That image couldn't be used. Try a JPG, PNG, WebP or GIF.",
  "La animación pesa más de 10 MB: queda como imagen fija.": "The animation is over 10 MB: it stays as a still image.",
  "Alto contraste oculta la imagen.": "High contrast hides the image.",
  "Tu sistema tiene las animaciones reducidas: se ve fija.": "Your system reduces animations: it shows as a still image.",
  "Posición y zoom": "Position and zoom",
  "Posición de la imagen": "Image position",
  "Ajustar": "Adjust",
  "Arrastra para mover. Usa la rueda para acercar o alejar.": "Drag to move. Use the wheel to zoom in or out.",
  "Alejar": "Zoom out",
  "Acercar": "Zoom in",
  "Restablecer": "Reset",
  "Tamaño del panel": "Panel size",
  "Compacto": "Compact",
  "Cómodo": "Comfortable",
  "Grande": "Large",
  "Interruptores": "Switches",
  "Arco": "Arch",
  "Luz": "Light",
  "Tecla": "Key",
  "Alto contraste": "High contrast",
  // Pestañas y perfiles
  "Secciones": "Sections",
  "Perfiles": "Profiles",
  "Notas": "Notes",
  "Calculadora": "Calculator",
  "Útiles": "Tools",
  "Enciende y apaga tweaks a tu gusto y guarda esa combinación con un nombre: Trabajo, Casa…": "Turn tweaks on and off as you like and save that combination under a name: Work, Home…",
  "Nombre del perfil": "Profile name",
  "Guardar": "Save",
  "Actualizar": "Update",
  "En uso": "In use",
  "encendido": "on",
  "encendidos": "on",
  "perfil": "profile",
  "Perfil borrado": "Profile deleted",
  "No se pudo guardar el perfil. Intenta de nuevo.": "The profile couldn't be saved. Try again.",
  // Notas
  "Notas de Nook": "Nook notes",
  "Nota": "Note",
  "nota": "note",
  "Nota nueva": "New note",
  "Escribe una nota…": "Write a note…",
  "Guardar nota": "Save note",
  "Abrir notas al lado": "Open notes alongside",
  "Descargar notas (.txt)": "Download notes (.txt)",
  "Borrar": "Delete",
  "Deshacer": "Undo",
  "Nota borrada": "Note deleted",
  "No hay espacio para guardar. Borra notas o quita la imagen de fondo.": "No space left to save. Delete notes or remove the background image.",
  "Tus notas anteriores siguen guardadas. Libera espacio para verlas.": "Your earlier notes are still saved. Free up space to see them.",
  // Calculadora
  "Operación": "Calculation",
  "Borrar todo": "Clear all",
  "Abrir paréntesis": "Open parenthesis",
  "Cerrar paréntesis": "Close parenthesis",
  "Borrar último": "Delete last",
  "Dividir": "Divide",
  "Multiplicar": "Multiply",
  "Restar": "Subtract",
  "Coma decimal": "Decimal comma",
  "Porcentaje": "Percent",
  "Sumar": "Add",
  "Calcular": "Calculate",
  "Copiar": "Copy",
  "Copiado": "Copied",
  "Vaciar historial": "Clear history",
  "Usar este resultado": "Use this result",
  "Revisa la operación": "Check the calculation",
  "Falta cerrar un paréntesis": "A parenthesis is not closed",
  "No se puede dividir por cero": "Can't divide by zero",
  "Resultado fuera de rango": "Result out of range",
  // Útiles
  "Tablas a CSV": "Tables to CSV",
  "No hay tablas en esta página.": "There are no tables on this page.",
  "Tabla": "Table",
  "tabla": "table",
  "tablas": "tables",
  "filas": "rows",
  "columnas": "columns",
  "descargar": "download",
  "Ver las": "Show all",
  "Separador": "Separator",
  "; Excel en español": "; Spanish Excel",
  ", Excel en inglés y otros": ", English Excel and others",
  "Cuentagotas": "Eyedropper",
  "Elegir un color de la página": "Pick a color from the page",
  "El navegador no lo permite en esta página. Prueba en otra que empiece con https.": "The browser doesn't allow it on this page. Try another one that starts with https.",
  "copiado": "copied",
  "guardado en Nook": "saved in Nook",
  // </dev>
};

let lang = localStorage.lang === "en" ? "en" : "es";
document.documentElement.lang = lang;
const tr = (es) => (lang === "en" && EN[es]) || es;

// Corre ahora y en cada cambio de idioma.
const langSubs = [];
function onLang(fn) {
  langSubs.push(fn);
  fn();
}
function setLang(l) {
  document.documentElement.lang = lang = l;
  langSubs.forEach((fn) => fn());
}

// Textos fijos del HTML. Va antes que los demás scripts: lo que escriba la persona nunca pasa por aquí.
function bindText(o, prop) {
  const es = o[prop]?.trim();
  if (EN[es]) onLang(() => (o[prop] = tr(es)));
}
for (const el of document.querySelectorAll("*")) {
  for (const prop of ["title", "ariaLabel", "placeholder"]) bindText(el, prop);
  for (const n of el.childNodes) if (n.nodeType === Node.TEXT_NODE) bindText(n, "data");
}
// <dev>
addEventListener("storage", (e) => { if (e.key === "lang") setLang(e.newValue === "en" ? "en" : "es"); }); // cambio hecho en otra vista
// </dev>
