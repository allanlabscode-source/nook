// Va en <head>: aplica la apariencia antes de pintar, sin destello del color por defecto.
// Negro o blanco, el que mejor se lea sobre ese color (luminancia de WCAG).
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b > .179 ? "#000" : "#fff";
}
// Encuadre de la imagen: proporción, posición (0 a 1) y zoom. Sin guardar, centrada y cubriendo el panel.
const readFit = () => (localStorage.bgFit || "1.5 0.5 0.5 1").split(" ").map(Number);
function applyFit(fit = readFit()) {
  ["ratio", "x", "y", "zoom"].forEach((name, i) => document.documentElement.style.setProperty("--img-" + name, fit[i]));
}
// La animación (GIF y similares) no cabe en localStorage: va en la caché de la extensión. La dirección es solo su nombre, no se visita.
const ANIM = "https://nook.invalid/fondo";
const stillOnly = matchMedia("(prefers-reduced-motion: reduce)");
let anim = {};
async function loadAnim(id) {
  anim = { id };
  const saved = await (await caches.open("nook")).match(ANIM);
  if (!saved || anim.id !== id) return;
  anim.url = URL.createObjectURL(await saved.blob());
  applyTheme();
}
let shown;
function applyTheme() {
  const root = document.documentElement;
  const { accent, scale, contrast, bg, bgAnim, bgShow, switch: style } = localStorage;
  for (const [name, value] of [["--accent", accent], ["--key", accent], ["--ink", accent && inkOn(accent)]])
    accent ? root.style.setProperty(name, value) : root.style.removeProperty(name);
  root.dataset.switch = style || "arco";
  root.style.zoom = scale || 1;
  root.toggleAttribute("data-contrast", contrast === "1");
  root.toggleAttribute("data-bg", !!bg);
  const moves = bg && bgAnim && contrast !== "1" && !stillOnly.matches;
  if (moves && anim.id !== bgAnim) loadAnim(bgAnim).catch(() => {}); // mientras carga, o si falla, queda la imagen fija
  const img = (moves && anim.id === bgAnim && anim.url) || bg;
  if (img !== shown) img ? root.style.setProperty("--img", `url("${img}")`) : root.style.removeProperty("--img");
  shown = img;
  applyFit();
  root.style.setProperty("--img-show", (bgShow || 50) / 100);
}
applyTheme();
addEventListener("storage", applyTheme); // cambio hecho en otra vista abierta (panel lateral)
