// Va en <head>: aplica la apariencia antes de pintar, sin destello del color por defecto.
function applyTheme() {
  const root = document.documentElement;
  const { accent, scale, contrast, bg, bgShow } = localStorage;
  accent ? root.style.setProperty("--accent", accent) : root.style.removeProperty("--accent");
  root.style.zoom = scale || 1;
  root.toggleAttribute("data-contrast", contrast === "1");
  root.toggleAttribute("data-bg", !!bg);
  bg ? root.style.setProperty("--img", `url("${bg}")`) : root.style.removeProperty("--img");
  root.style.setProperty("--img-show", (bgShow || 50) / 100);
}
applyTheme();
addEventListener("storage", applyTheme); // cambio hecho en otra vista abierta (panel lateral)
