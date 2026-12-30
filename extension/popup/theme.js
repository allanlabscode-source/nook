// Va en <head>: aplica la apariencia antes de pintar, sin destello del color por defecto.
// Negro o blanco, el que mejor se lea sobre ese color (luminancia de WCAG).
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b > .179 ? "#000" : "#fff";
}
function applyTheme() {
  const root = document.documentElement;
  const { accent, scale, contrast, bg, bgShow, switch: style } = localStorage;
  for (const [name, value] of [["--accent", accent], ["--key", accent], ["--ink", accent && inkOn(accent)]])
    accent ? root.style.setProperty(name, value) : root.style.removeProperty(name);
  root.dataset.switch = style || "arco";
  root.style.zoom = scale || 1;
  root.toggleAttribute("data-contrast", contrast === "1");
  root.toggleAttribute("data-bg", !!bg);
  bg ? root.style.setProperty("--img", `url("${bg}")`) : root.style.removeProperty("--img");
  root.style.setProperty("--img-show", (bgShow || 50) / 100);
}
applyTheme();
addEventListener("storage", applyTheme); // cambio hecho en otra vista abierta (panel lateral)
