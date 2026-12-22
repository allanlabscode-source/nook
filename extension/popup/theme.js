// Va en <head>: aplica color, tamaño y contraste antes de pintar, sin destello del color por defecto.
function applyTheme() {
  const root = document.documentElement;
  if (localStorage.accent) root.style.setProperty("--accent", localStorage.accent);
  root.style.zoom = localStorage.scale || 1;
  root.toggleAttribute("data-contrast", localStorage.contrast === "1");
}
applyTheme();
addEventListener("storage", applyTheme); // cambio hecho en otra vista abierta (panel lateral)
