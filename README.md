<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
    <img src="assets/banner-light.svg" alt="Nook — un conjunto de tweaks ultraligero para tu navegador" width="100%">
  </picture>
</p>

<p align="center">
  <b>Dos ediciones. Gratis. Cero ruido.</b><br>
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

| | <img src="tools/lite-icons/icon.svg" width="36" alt=""><br>**Nook Lite** | <img src="extension/icons/icon.svg" width="36" alt=""><br>**Nook Pro** |
|---|:-:|:-:|
| Anuncios · Cookies · Notificaciones · Enlaces | ✓ | ✓ |
| Pausar en un sitio | ✓ | ✓ |
| YouTube · Twitch · Búsqueda | | ✓ |
| Flotantes · Movimiento · Video | | ✓ |

Las dos son gratis, de código abierto y piden los mismos permisos. Instala solo una: Pro ya incluye todo lo de Lite.

- **Ultraligero.** Unos 16 KB de JavaScript (9 KB en Lite), sin librerías ni paso de compilación. La lista de bloqueo la aplica el propio navegador.
- **Local.** Sin servidores, sin cuentas, sin telemetría. Lo que pasa en tu navegador se queda ahí.
- **Modular.** Cada tweak tiene su interruptor, y puedes pausar Nook entero en un sitio concreto.

<br>

## Tweaks

| | Tweak | Qué hace | Por defecto |
|:-:|---|---|:-:|
| <img src="assets/tweaks/adblock.svg" width="22" alt=""> | **Anuncios** | Bloquea 5.398 dominios de anuncios y rastreo a nivel de red, con excepciones para no romper sitios, y colapsa los huecos que dejan en la página. | `ON` |
| <img src="assets/tweaks/cookies.svg" width="22" alt=""> | **Cookies** | Oculta los banners de consentimiento y sus capas oscuras, y te devuelve el scroll. | `ON` |
| <img src="assets/tweaks/notif.svg" width="22" alt=""> | **Notificaciones** | Silencia el "¿permitir notificaciones?". Los sitios que ya autorizaste siguen funcionando. | `ON` |
| <img src="assets/tweaks/cleanurls.svg" width="22" alt=""> | **Enlaces** | Quita `utm_*`, `fbclid`, `gclid`, `si` y compañía de las URLs que copias, y los más comunes también al abrir un enlace. | `ON` |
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
      Pasa el cursor sobre un tweak para ver qué hace exactamente.<br><br>
      ¿Una web se ve mal? <b>Pausar en este sitio</b> apaga Nook solo ahí, bloqueo de red incluido.
    </td>
  </tr>
</table>

<br>

## Instalación

Nook se instala como extensión sin empaquetar: no está en ninguna tienda.

**Chrome · Edge · Brave · Opera · Vivaldi**

1. Descarga `nook-pro` o `nook-lite` (`.zip`) desde **[Releases](https://github.com/allanlabscode-source/nook/releases/latest)** y descomprímelo en un lugar fijo.
2. Abre `chrome://extensions` (en Edge, `edge://extensions`).
3. Activa **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar extensión sin empaquetar** y elige la carpeta descomprimida, la que contiene `manifest.json`.
5. Fija el icono desde el menú de extensiones 🧩.

> [!IMPORTANT]
> El navegador lee la extensión desde esa carpeta. Si la mueves o la borras, Nook deja de funcionar.

**Actualizar**

Descarga la nueva versión desde Releases, reemplaza la carpeta y pulsa el botón de recarga ↻ de Nook en `chrome://extensions`.

<br>

## Privacidad

Nook pide solo lo que usa:

| Permiso | Para qué |
|---|---|
| `storage` | Guardar en tu navegador qué tweaks están encendidos y qué sitios están en pausa. |
| `declarativeNetRequest` | Bloquear dominios de anuncios y limpiar URLs con reglas que evalúa el propio navegador. Nook nunca ve tus peticiones. |
| Acceso a sitios | Aplicar los tweaks dentro de las páginas y saber qué sitio pausar. YouTube y Twitch reciben su script solo en sus propios dominios. |

No pide `tabs`, `history`, `cookies` ni `webRequest`. No hay una sola petición de red saliente en el código.

Detalle completo en la [política de privacidad](PRIVACIDAD.md) y el [aviso legal](AVISO-LEGAL.md).

<br>

## Cómo está hecho

```
extension/
├── manifest.json        Manifest V3
├── background.js        enciende/apaga las reglas de red
├── defaults.js          valores por defecto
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
│   ├── cleanurls.js     limpieza al copiar
│   ├── videocontrol.js  atajos de video
│   ├── notif-ctrl.js    puente entre el ajuste y la página
│   └── notif.js         corre en la página y silencia requestPermission
├── popup/               panel de interruptores
└── icons/               icon.svg + 16 · 48 · 128 px
```

La mayoría de tweaks son **CSS puro**: el coste en una página es insertar (o no) una hoja de estilo. Solo Enlaces, Video y Notificaciones ejecutan lógica, y lo justo.

`python3 tools/build.py` genera los zip de las dos ediciones desde esta misma carpeta.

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
- **"Copiar dirección del enlace" no se limpia.** Ese menú pertenece al navegador; el enlace se limpia al abrirlo.
- **Video no alcanza reproductores dentro de iframes de otro dominio.**
- **Los anuncios dentro de los videos de YouTube no se bloquean.** Cambian a menudo y exigen mantenimiento constante.
- **No suspende pestañas.** Para eso está el Ahorro de memoria de Chrome, en `chrome://settings/performance`.
- Requiere Chrome o Edge 111+. Firefox no está soportado por ahora.

</details>

<br>

## Licencia

Nook es software libre: puedes descargarlo y usarlo sin coste. El código se publica bajo la [GNU Affero General Public License v3.0](LICENSE).

La lista de bloqueo deriva de [EasyList y EasyPrivacy](https://easylist.to/), de The EasyList authors, usadas bajo GPLv3. La selección de dominios se apoya en la lista de [Peter Lowe](https://pgl.yoyo.org/adservers/).

<br>

<p align="center">
  <img src="extension/icons/icon.svg" width="28" alt=""><br>
  <sub>Hecho para pesar poco. <a href="CHANGELOG.md">Historial de versiones</a> · © 2026 Allan</sub>
</p>
