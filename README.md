<p align="center">
  <img src="assets/banner-light.svg" alt="Nook — un conjunto de tweaks ultraligero para tu navegador" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/versi%C3%B3n-2.5.0-10b981" alt="versión 2.5.0">
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white" alt="Manifest V3">
  <img src="https://img.shields.io/badge/licencia-AGPL--3.0-blue" alt="licencia AGPL-3.0">
  <img src="https://img.shields.io/badge/telemetr%C3%ADa-0-brightgreen" alt="telemetría 0">
</p>

<p align="center">
  <b>Tres ediciones. Gratis. Cero ruido.</b><br>
  <sub>
    <a href="#qué-es">Qué es</a> ·
    <a href="#instalación">Instalación</a> ·
    <a href="#tweaks">Tweaks</a> ·
    <a href="#privacidad">Privacidad</a> ·
    <a href="#limitaciones">Limitaciones</a>
  </sub>
</p>

<p align="center">
  <b>↓ Descargar:</b>
  <a href="https://github.com/allanlabscode-source/nook/releases/download/lite-2.5.0/nook-lite-v2.5.0.zip"><b>Lite</b></a> ·
  <a href="https://github.com/allanlabscode-source/nook/releases/download/pro-2.5.0/nook-pro-v2.5.0.zip"><b>Pro</b></a> ·
  <a href="https://github.com/allanlabscode-source/nook/releases/download/developer-2.5.0/nook-developer-v2.5.0.zip"><b>Developer</b></a>
  <br><sub>¿No sabes cuál? Empieza por Lite.</sub>
</p>

<!-- TEMPORAL: borrar este aviso al publicar las releases 2.5.0 -->
> [!NOTE]
> **La 2.5.0 aún no está publicada.** Sus enlaces de descarga darán error 404 hasta entonces. Mientras tanto, usa la 2.4.1 desde [Releases](https://github.com/allanlabscode-source/nook/releases).

> [!WARNING]
> **Developer: respalda tus notas antes de volver a la 2.4.1.** Desde la 2.5.0 se guardan en otro lugar (`localStorage` del panel) y la 2.4.1 no las muestra. Antes de cambiar, usa **Notas → Descargar notas (.txt)**. Si reemplazas los archivos en la misma carpeta, reaparecen al volver a la 2.5.0; si quitas la extensión, se borran. El .txt es para leer o copiar: Nook no lo importa.

<br>

## Qué es

Nook no es una suite ni un bloqueador gigante. Es un **conjunto de tweaks pequeños**, cada uno hace una sola cosa, empaquetados en una única extensión para no multiplicar procesos de fondo.

| | <img src="tools/lite-icons/icon.svg" width="36" alt=""><br>**Nook Lite** | <img src="tools/pro-icons/icon.svg" width="36" alt=""><br>**Nook Pro** | <img src="extension/icons/128.png" width="36" alt=""><br>**Nook Developer** |
|---|:-:|:-:|:-:|
| Anuncios · Cookies · Notificaciones · Enlaces | ✓ | ✓ | ✓ |
| Pausar en un sitio | ✓ | ✓ | ✓ |
| YouTube · Twitch · Búsqueda | | ✓ | ✓ |
| Flotantes · Movimiento · Video | | ✓ | ✓ |
| Perfiles · Notas · Calculadora · Tablas a CSV · Cuentagotas | | | ✓ |
| Autoplay · Contador · Anuncios por sitio · Apariencia del panel | | | ✓ |
| **Descargar 2.5.0** | [Lite](https://github.com/allanlabscode-source/nook/releases/download/lite-2.5.0/nook-lite-v2.5.0.zip) | [Pro](https://github.com/allanlabscode-source/nook/releases/download/pro-2.5.0/nook-pro-v2.5.0.zip) | [Developer](https://github.com/allanlabscode-source/nook/releases/download/developer-2.5.0/nook-developer-v2.5.0.zip) |

Las tres son gratis y de código abierto. Instala solo una: cada edición incluye todo lo de la anterior.

- **Ultraligero.** Sin librerías ni paso de compilación. La lista de bloqueo la aplica el propio navegador.
- **Local.** Sin servidores, sin cuentas, sin telemetría. Lo que pasa en tu navegador se queda ahí.
- **Modular.** Cada tweak tiene su interruptor, y puedes pausar Nook entero en un sitio concreto.

**Cuánto pesa** (1 KB = 1.024 bytes)

| | Lite | Pro | Developer |
|---|:-:|:-:|:-:|
| Código JavaScript, sin comprimir | 17 KB | 24 KB | 53 KB |
| Descarga `.zip` completa | 73 KB | 77 KB | 113 KB |

El `.zip` pesa más que el código porque trae la lista de bloqueo (unos 41 KB comprimida), la licencia y los iconos. Esa lista no es código: la lee el navegador.

<br>

## Instalación

Nook se instala como extensión sin empaquetar: no está en ninguna tienda.

**Chrome · Edge · Brave · Opera · Vivaldi**

1. Descarga **una** edición desde la [tabla de arriba](#qué-es) y descomprímela en un lugar fijo.
2. Abre `chrome://extensions` (en Edge, `edge://extensions`).
3. Activa **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar extensión sin empaquetar** y elige la carpeta descomprimida, la que contiene `manifest.json`.
5. Fija el icono desde el menú de extensiones 🧩.

> [!IMPORTANT]
> El navegador lee la extensión desde esa carpeta. Si la mueves o la borras, Nook deja de funcionar.

**Actualizar**

Descarga la nueva versión de tu edición, reemplaza la carpeta y pulsa el botón de recarga ↻ de Nook en `chrome://extensions`. No quites la extensión para actualizar: se borrarían tus ajustes y notas.

<br>

## Tweaks

| | Tweak | Qué hace | Por defecto |
|:-:|---|---|:-:|
| <img src="assets/tweaks/adblock.svg" width="22" alt=""> | **Anuncios** | Bloquea 5.398 dominios de anuncios y rastreo a nivel de red, con excepciones para no romper sitios, y colapsa los huecos que dejan en la página. | `ON` |
| <img src="assets/tweaks/cookies.svg" width="22" alt=""> | **Cookies** | Oculta los banners de consentimiento y sus capas oscuras, y te devuelve el scroll. | `ON` |
| <img src="assets/tweaks/notif.svg" width="22" alt=""> | **Notificaciones** | Silencia el "¿permitir notificaciones?". Los sitios que ya autorizaste siguen funcionando. | `ON` |
| <img src="assets/tweaks/cleanurls.svg" width="22" alt=""> | **Enlaces** | Quita `utm_*`, `fbclid`, `gclid` y compañía de las URLs que copias, y los más comunes también al abrir un enlace. | `ON` |
| <img src="assets/tweaks/ytclean.svg" width="22" alt=""> | **YouTube** | Fuera Shorts, pantallas finales, mixes automáticos, modo ambiente y botones que nadie usa. | `ON` |
| <img src="assets/tweaks/twclean.svg" width="22" alt=""> | **Twitch** | Fuera banners de subs y Drops, Prime Loot, overlays sobre el video y carruseles promocionales. | `ON` |
| <img src="assets/tweaks/search.svg" width="22" alt=""> | **Búsqueda** | Oculta los resultados patrocinados de Google y Bing. | `ON` |
| <img src="assets/tweaks/floating.svg" width="22" alt=""> | **Flotantes** | Oculta burbujas de chat de soporte y el aviso "Iniciar sesión con Google". | `OFF` |
| <img src="assets/tweaks/motion.svg" width="22" alt=""> | **Movimiento** | Las animaciones de las páginas saltan al final. | `OFF` |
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

## Solo en Developer

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/developer-dark.png">
    <img src="assets/developer-light.png" alt="Nook Developer: tweaks, notas, calculadora y apariencia" width="100%">
  </picture>
</p>

| Función | Qué hace |
|---|---|
| **Perfiles** | Guarda una combinación de tweaks con un nombre y cámbiala con un clic. |
| **Notas** | Escribe mientras navegas. Cada nota recuerda la página. "Abrir notas al lado" las deja fijas junto a la web. |
| **Calculadora** | Con teclado o botones, porcentajes de mesa (`100.000 + 19%` = 119.000) y las últimas 10 operaciones. Usa coma decimal y punto de miles. |
| **Tablas a CSV** | Descarga las tablas de la página, también las de iframes, listas para Excel. |
| **Cuentagotas** | Copia el color de cualquier punto de la página y guarda los últimos 8. |
| **Autoplay** | Los videos y audios no arrancan hasta que interactúas. YouTube, Twitch y las videollamadas quedan fuera. |
| **Contador** | Muestra en el icono cuántas peticiones se bloquearon en la página. |
| **Permitir anuncios en un sitio** | Apaga solo el bloqueo de anuncios ahí. Los demás tweaks siguen. |
| **Apariencia** | Cualquier color, imagen de fondo con visibilidad ajustable, alto contraste y cuatro tamaños de panel: 0,75×, 1×, 1,25× y 1,5×. |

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
      Sin onboarding. Developer añade cuatro pestañas: Perfiles, Notas, Calculadora y Útiles. El panel sigue el tema claro u oscuro de tu sistema, y los cambios se aplican al instante en las pestañas abiertas.<br><br>
      Pasa el cursor sobre un tweak para ver qué hace exactamente.<br><br>
      ¿Demasiadas opciones? <b>Personalizar</b> (en Developer, la «n» arriba a la derecha) quita del panel lo que no uses, sin apagarlo.<br><br>
      ¿Una web se ve mal? <b>Pausar aquí</b> apaga Nook solo ahí, bloqueo de red incluido.
    </td>
  </tr>
</table>

<br>

## Privacidad

Nook pide solo lo que usa:

| Permiso | Para qué |
|---|---|
| `storage` | Guardar en tu navegador tus ajustes y sitios en pausa. En Developer, también perfiles y colores. |
| `declarativeNetRequest` | Bloquear dominios de anuncios y limpiar URLs con reglas que evalúa el propio navegador. Nook nunca ve tus peticiones. |
| `scripting` | Solo Developer: leer tablas y abrir el cuentagotas, cuando lo pides. |
| `sidePanel` | Solo Developer: notas al lado de la web. |
| Acceso a sitios | Aplicar los tweaks dentro de las páginas y saber qué sitio pausar. YouTube y Twitch reciben su script solo en sus propios dominios. |

No pide `tabs`, `history`, `cookies` ni `webRequest`. No hay una sola petición de red saliente en el código.

Detalle completo en la [política de privacidad](PRIVACIDAD.md) y el [aviso legal](AVISO-LEGAL.md).

<br>

## Cómo está hecho

```
extension/
├── manifest.json        Manifest V3
├── background.js        enciende/apaga las reglas de red
├── defaults.js          valores por defecto y reglas de red por sitio
├── rules.json           bloqueo: 5.398 dominios + 249 excepciones (lo genera tools/build-rules.py)
├── rules-urls.json      parámetros de rastreo que se quitan al navegar
├── content/
│   ├── _toggle.js       helpers compartidos: ajustes, pausa por sitio e inyección de CSS
│   ├── cosmetic.js      ┐
│   ├── cookies.js       │ tweaks de solo CSS: una línea cada uno
│   ├── youtube.js       │
│   ├── twitch.js        │
│   ├── search.js        │
│   ├── floating.js      │
│   ├── motion.js        ┘
│   ├── cleanurls.js     limpieza al copiar; corre en la página
│   ├── videocontrol.js  atajos de video
│   ├── page-ctrl.js     puente entre los ajustes y la página
│   ├── autoplay*.js     (Developer) frena la reproducción automática
│   └── notif.js         corre en la página y silencia requestPermission
├── popup/               panel; calc.js, dev.js, notes.* y theme.js son de Developer
└── icons/               16 · 48 · 128 px (los de Lite y Pro, en tools/)
```

La mayoría de tweaks son **CSS puro**: el coste en una página es insertar (o no) una hoja de estilo. Solo Enlaces, Video, Autoplay y Notificaciones ejecutan lógica, y lo justo.

`python3 tools/build.py` genera los zip de las tres ediciones. `extension/` es Developer; Pro y Lite salen de ahí, recortadas.

`node --test` carga cada edición en Chromium y comprueba lo esencial (requiere Playwright). GitHub lo ejecuta en cada cambio. YouTube, Twitch y Google se prueban con réplicas, no con los sitios reales.

<br>

## Limitaciones

Lo que Nook no hace, y por qué:

- **No reemplaza a uBlock.** Es un bloqueador liviano con lista curada. Para bloqueo exhaustivo en Chrome, usa uBlock Origin Lite y apaga el tweak Anuncios; los demás tweaks conviven sin problema. Pausar un sitio en Nook no pausa uBlock.
- **Los anuncios pre-roll de Twitch no se bloquean.** Llegan dentro del flujo de video, fuera del alcance de CSS.
- **YouTube y Twitch cambian su HTML a menudo.** Algún selector puede dejar de funcionar hasta la siguiente versión.
- **Cookies oculta, no rechaza.** El banner desaparece, pero el sitio no recibe un "rechazo" formal.
- **Notificaciones impide autorizar sitios nuevos.** Para permitir uno, apaga el tweak un momento o usa los ajustes del sitio.
- **Un botón "Compartir" que copia texto junto al enlace no se limpia.** Solo si copia el enlace solo.
- **Al copiar texto con enlaces, solo se limpian si alguna dirección con rastreo está a la vista.** Un enlace oculto tras una palabra se copia tal cual.
- **"Copiar dirección del enlace" no se limpia.** Ese menú pertenece al navegador; el enlace se limpia al abrirlo.
- **Video no alcanza reproductores dentro de iframes de otro dominio.**
- **Los anuncios dentro de los videos de YouTube no se bloquean.** Cambian a menudo y exigen mantenimiento constante.
- **No suspende pestañas.** Para eso está el Ahorro de memoria de Chrome, en `chrome://settings/performance`.
- **Autoplay deja pasar lo que arranque justo después de un clic.** Durante unos segundos el navegador no distingue si ese clic pedía el video.
- **Tablas a CSV solo lee lo que está cargado.** Si la tabla tiene varias páginas, hay que descargar cada una.
- Requiere Chrome o Edge 111+ (116+ en Developer). Firefox no está soportado por ahora.

<br>

## Créditos

Nook es un proyecto de Allan, desarrollado con asistencia de inteligencia artificial.
El código no fue escrito en su totalidad por mí: dirigí el proceso y Claude
(Anthropic) participó como contribuidor.

La ilustración del icono de Developer se creó con Claude Design bajo mi dirección.

© 2026 Allan. Código bajo licencia AGPLv3.

<br>

## Licencia

Nook es software libre: puedes descargarlo y usarlo sin coste. El código se publica bajo la [GNU Affero General Public License v3.0](LICENSE).

La lista de bloqueo deriva de [EasyList y EasyPrivacy](https://easylist.to/), de The EasyList authors, usadas bajo GPLv3. La selección de dominios se apoya en la lista de [Peter Lowe](https://pgl.yoyo.org/adservers/).

<br>

<p align="center">
  <img src="tools/lite-icons/icon.svg" width="28" alt="Nook Lite">&nbsp;
  <img src="tools/pro-icons/icon.svg" width="28" alt="Nook Pro">&nbsp;
  <img src="extension/icons/128.png" width="28" alt="Nook Developer"><br>
  <sub>Hecho para pesar poco. <a href="CHANGELOG.md">Historial de versiones</a> · © 2026 Allan</sub>
</p>
