<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
    <img src="assets/banner-light.svg" alt="Nook — un conjunto de tweaks ultraligero para tu navegador" width="100%">
  </picture>
</p>

<p align="center">
  <b>Ocho tweaks. Una extensión. Cero ruido.</b><br>
  <sub>
    <a href="#qué-es">Qué es</a> ·
    <a href="#tweaks">Tweaks</a> ·
    <a href="#instalación">Instalación</a> ·
    <a href="#privacidad">Privacidad</a> ·
    <a href="#limitaciones">Limitaciones</a>
  </sub>
</p>

<p align="center">
  <a href="https://github.com/allanlabscode-source/nook/releases/latest"><b>↓ Descargar Nook</b></a>
</p>

<br>

## Qué es

Nook no es una suite ni un bloqueador gigante. Es un **conjunto de tweaks pequeños**, cada uno hace una sola cosa, empaquetados en una única extensión para no multiplicar procesos de fondo.

- **Ultraligero.** ~33 KB en total, ~16 KB de JavaScript. Sin paso de compilación, sin librerías.
- **Local.** Sin servidores, sin cuentas, sin telemetría. Lo que pasa en tu navegador se queda ahí.
- **Modular.** Cada tweak tiene su interruptor. Un tweak apagado no trabaja: su script sale en la primera línea.

<br>

## Tweaks

| | Tweak | Qué hace | Por defecto |
|:-:|---|---|:-:|
| <img src="assets/tweaks/adblock.svg" width="22" alt=""> | **Anuncios** | Bloquea 58 dominios de anuncios y rastreo a nivel de red, y colapsa los huecos que dejan en la página. | `ON` |
| <img src="assets/tweaks/cookies.svg" width="22" alt=""> | **Cookies** | Oculta los banners de consentimiento y sus capas oscuras, y te devuelve el scroll. | `ON` |
| <img src="assets/tweaks/notif.svg" width="22" alt=""> | **Notificaciones** | Silencia el "¿permitir notificaciones?". Los sitios que ya autorizaste siguen funcionando. | `ON` |
| <img src="assets/tweaks/perf.svg" width="22" alt=""> | **Rendimiento** | Difiere imágenes e iframes fuera de pantalla y el render de bloques largos. Lo visible carga primero. | `ON` |
| <img src="assets/tweaks/cleanurls.svg" width="22" alt=""> | **Enlaces** | Quita `utm_*`, `fbclid`, `gclid`, `si` y compañía de las URLs que copias. | `ON` |
| <img src="assets/tweaks/ytclean.svg" width="22" alt=""> | **YouTube** | Fuera Shorts, pantallas finales, mixes automáticos, modo ambiente y botones que nadie usa. | `ON` |
| <img src="assets/tweaks/twclean.svg" width="22" alt=""> | **Twitch** | Fuera banners de subs y Drops, Prime Loot, overlays sobre el video y carruseles promocionales. | `ON` |
| <img src="assets/tweaks/videocontrol.svg" width="22" alt=""> | **Video** | Velocidad y Picture-in-Picture por teclado en cualquier `<video>`. | `OFF` |

<details>
<summary><b>Atajos del tweak Video</b></summary>
<br>

| Atajo | Acción |
|---|---|
| <kbd>Alt</kbd> + <kbd>1</kbd> | Velocidad 1× |
| <kbd>Alt</kbd> + <kbd>2</kbd> | Velocidad 1.25× |
| <kbd>Alt</kbd> + <kbd>3</kbd> | Velocidad 1.5× |
| <kbd>Alt</kbd> + <kbd>4</kbd> | Velocidad 2× |
| <kbd>Alt</kbd> + <kbd>P</kbd> | Picture-in-Picture (entrar / salir) |

Actúa sobre el video que se está reproduciendo o, si ninguno suena, sobre el más grande. No se activa mientras escribes en un campo de texto.
</details>

<br>

## El panel

<table>
  <tr>
    <td width="250">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="assets/popup-dark.png">
        <img src="assets/popup-light.png" alt="Panel de Nook con un interruptor por tweak" width="250">
      </picture>
    </td>
    <td>
      Un clic en el icono abre una lista de interruptores. Nada más.<br><br>
      Sin pestañas, sin ajustes escondidos, sin onboarding. El panel sigue el tema claro u oscuro de tu sistema, y los cambios se aplican al instante en las pestañas abiertas.<br><br>
      Pasa el cursor sobre un tweak para ver qué hace exactamente.
    </td>
  </tr>
</table>

<br>

## Instalación

Nook se instala como extensión sin empaquetar: no está en ninguna tienda.

**Chrome · Edge · Brave · Opera · Vivaldi**

1. Descarga `nook-v2.0.0.zip` desde **[Releases](https://github.com/allanlabscode-source/nook/releases/latest)** y descomprímelo en un lugar fijo.
2. Abre `chrome://extensions` (en Edge, `edge://extensions`).
3. Activa **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar extensión sin empaquetar** y elige la carpeta **`nook`**, la que contiene `manifest.json`.
5. Fija el icono desde el menú de extensiones 🧩.

> [!IMPORTANT]
> El navegador lee la extensión desde esa carpeta. Si la mueves o la borras, Nook deja de funcionar.

**Firefox 128+**

1. Abre `about:debugging#/runtime/this-firefox`.
2. **Cargar complemento temporal** → elige `nook/manifest.json`.

La instalación temporal se pierde al cerrar Firefox; para dejarla permanente hay que firmar el paquete en addons.mozilla.org.

**Actualizar**

Descarga la nueva versión desde Releases, reemplaza la carpeta `nook` y pulsa el botón de recarga ↻ de Nook en `chrome://extensions`.

<br>

## Privacidad

Nook pide solo lo que usa:

| Permiso | Para qué |
|---|---|
| `storage` | Guardar en tu navegador qué tweaks están encendidos. |
| `declarativeNetRequest` | Bloquear dominios de anuncios con reglas que evalúa el propio navegador. Nook nunca ve tus peticiones. |
| Acceso a sitios | Aplicar los tweaks dentro de las páginas. YouTube y Twitch reciben su script solo en sus propios dominios. |

No pide `tabs`, `history`, `cookies` ni `webRequest`. No hay una sola petición de red saliente en el código.

<br>

## Cómo está hecho

```
extension/
├── manifest.json        Manifest V3
├── background.js        enciende/apaga las reglas de red
├── rules.json           59 reglas: 1–35 anuncios · 101–123 rastreadores · 200 pixel de Facebook
├── content/
│   ├── _toggle.js       helper compartido: inyecta o retira CSS según el interruptor
│   ├── cosmetic.js      ┐
│   ├── cookies.js       │ tweaks de solo CSS: una línea cada uno
│   ├── youtube.js       │
│   ├── twitch.js        ┘
│   ├── perf.js          carga diferida y content-visibility
│   ├── cleanurls.js     limpieza al copiar
│   ├── videocontrol.js  atajos de video
│   ├── notif-ctrl.js    puente entre el ajuste y la página
│   └── notif.js         corre en la página y silencia requestPermission
├── popup/               panel de interruptores
└── icons/               icon.svg + 16 · 48 · 128 px
```

La mayoría de tweaks son **CSS puro**: el coste en una página es insertar (o no) una hoja de estilo. Solo Rendimiento, Enlaces, Video y Notificaciones ejecutan lógica, y lo justo.

**Lenguajes**

| Lenguaje | Uso | Proporción |
|---|---|:-:|
| JavaScript | Lógica de los tweaks, el panel y el bloqueo de red | 80 % |
| CSS | Tweaks cosméticos y estilos del panel | 10 % |
| HTML | Estructura del panel | 10 % |

También usa JSON para el manifiesto y las reglas de bloqueo, y SVG para los iconos. Todo es JavaScript plano, sin TypeScript, frameworks ni paso de compilación.

<br>

## Limitaciones

<details>
<summary>Lo que Nook no hace, y por qué</summary>
<br>

- **No reemplaza a uBlock Origin.** Es un bloqueador liviano con lista curada. Para bloqueo exhaustivo, usa uBlock Origin y apaga el tweak Anuncios; los demás tweaks conviven sin problema.
- **Los anuncios pre-roll de Twitch no se bloquean.** Llegan dentro del flujo de video, fuera del alcance de CSS.
- **YouTube y Twitch cambian su HTML a menudo.** Algún selector puede dejar de funcionar hasta la siguiente versión.
- **Cookies oculta, no rechaza.** El banner desaparece, pero el sitio no recibe un "rechazo" formal.
- **Notificaciones impide autorizar sitios nuevos.** Para permitir uno, apaga el tweak un momento o usa los ajustes del sitio.
- **Enlaces solo limpia el texto que copias de la página.** "Copiar dirección del enlace" y la barra de direcciones pertenecen al navegador.
- **Video no alcanza reproductores dentro de iframes de otro dominio.**
- **No suspende pestañas.** Para eso está el Ahorro de memoria de Chrome, en `chrome://settings/performance`.
- Requiere Chrome/Edge 111+ o Firefox 128+.

</details>

<br>

## Licencia

Nook es **gratuito para descargar y usar**, pero no es código abierto. No está permitido modificarlo, reutilizar su código ni redistribuirlo sin autorización escrita del autor. Las versiones oficiales solo se publican en este repositorio. Detalles en [LICENSE](LICENSE).

<br>

<p align="center">
  <img src="extension/icons/icon.svg" width="28" alt=""><br>
  <sub>Hecho para pesar poco. <a href="CHANGELOG.md">Historial de versiones</a> · © 2026 Allan</sub>
</p>
