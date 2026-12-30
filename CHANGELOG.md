# Historial de versiones

Lo que no indica edición vale para las tres.

## 2.8.0

**Nuevo** (Developer)
- **Ajustar la imagen de fondo**: muévela arrastrando, y acércala o aléjala con la rueda o los botones.
- **GIF animado** de fondo, hasta 10 MB. Queda fijo si tu sistema reduce las animaciones.

**Mejorado** (Developer)
- **Alto contraste** avisa que oculta la imagen de fondo.

## 2.7.0

**Nuevo**
- **Idioma**: el panel puede verse en español o en inglés, desde Personalizar. Sigue en español mientras no lo cambies.
- **Interruptores**: la «n» de Nook ahora se desliza, hueca si está apagado y llena si está encendido. Las fichas quedan neutras.
- **Forma de los interruptores** (Developer): elige Arco, Luz o Tecla en Personalizar.

**Mejorado** (Developer)
- **Personalizar**: una fila por ajuste, con la lista de lo que se ve plegada. Se abre desde un icono de ajustes y se cierra con Listo.
- **Pestañas**: más separadas, y la activa lleva solo el subrayado.
- **Permitir anuncios** queda bajo el nombre del sitio, y las acciones secundarias van subrayadas.
- **Perfiles**: el activo dice "En uso".

## 2.6.1

**Corregido**
- **Páginas que se reescriben muchas veces**: los anuncios y avisos de cookies ya no reaparecen.
- **Sin espacio** (Developer): la calculadora sigue funcionando, y Personalizar, Apariencia y la imagen de fondo avisan qué pasa.
- **Cuentagotas** (Developer): si el navegador no lo permite en una página, ahora lo dice en vez de cerrarse.

## 2.6.0

> [!WARNING]
> **Developer: las notas cambian de lugar.** Pasan de `chrome.storage` a `localStorage` del panel, y se copian solas la primera vez que abres Notas o el panel. La 2.4.1 no las ve: si piensas volver a ella, descárgalas antes con **Notas → Descargar notas (.txt)**.

**Nuevo**
- **Deshacer** (Developer): al borrar una nota o un perfil, puedes recuperarlo durante 6 segundos. Si borras varios seguidos, los recupera todos. Reemplaza la confirmación.

**Mejorado**
- **Panel**: más contraste, columnas parejas, el sitio y "Pausar aquí" en una sola fila, y acciones secundarias más discretas.
- **Personalizar** usa casillas comunes, para no confundir "visible" con "encendido". En Developer se abre desde un icono, la «n» arriba a la derecha.
- **Tablas a CSV** (Developer): la lista viene plegada, con la cantidad de tablas a la vista.
- **Notas** (Developer): ahora se guardan solo en el panel. Antes, cada tecla avisaba el cambio a todas las pestañas abiertas. Las notas que ya tenías se conservan.
- **Interruptores**: en Lite y Pro el arco se llena como un vaso de agua. En Developer son un visor al costado de la ficha, con una muesca angular que se desliza y calza; las pestañas también encajan, y el sello destella cuando algo se guarda o se recupera, también en las notas al lado. Sin movimiento si tu sistema pide reducir animaciones.
- **Cuentagotas** (Developer): los colores guardados se muestran como círculos.
- Cada página lee los ajustes una sola vez.
- Los zip de Lite y Pro ya no llevan un `icon.svg` que nadie usaba.

**Corregido**
- **Pestañas** (Developer): al ocultar algunas desde Personalizar, las que quedan se agrupan a la izquierda, sin huecos. Al cambiar de pestaña, las demás ya no se corren.
- **Anuncios**: los anuncios que contienen un `article` vuelven a ocultarse, salvo que tenga subtítulos o párrafos. También se protege la página con un título principal o varios artículos.
- **Anuncios y Cookies**: el contenido principal, un título, un artículo o un formulario para publicar avisos ya no se ocultan por el nombre de su clase.
- **Anuncios y Cookies**: ya no se oculta contenido solo porque su clase contiene «advertisement» o «cookie-consent», como una ficha de avisos clasificados.
- **Enlaces**: al copiar un enlace seguido de `,`, `;` o `|` y otro dato, ese dato ya no se pierde.
- **Páginas que se reescriben enteras**: los anuncios y avisos de cookies ya no reaparecen.
- **Pausar aquí** en `www.sitio` ya no apaga Nook en los demás subdominios.
- **Anuncios y Cookies**: ya no se oculta un texto sobre la política de publicidad ni una receta de cookies.
- **Enlaces**: ya no se quitan parámetros que pueden ser del sitio, como `pk_id`, `ga_id` o `at_date`. Los rastreadores con apóstrofo o doble paréntesis ya no rompen el enlace copiado.
- **Enlaces**: al copiar varios enlaces separados por coma, punto y coma o barra, ya no se pierde ninguno. Tampoco las comillas de cierre.
- **Notas** (Developer): el borrador se mantiene igual en el panel y en las notas al lado, y las notas se leen bien sobre una imagen de fondo.

## 2.4.1

**Corregido**
- **Anuncios y Cookies**: en un sitio que marcara `html` o `body` con ciertas clases, la página podía quedar en blanco. Tampoco se oculta ya un contenedor que envuelve el contenido principal.
- **Anuncios**: si una página llevaba el anuncio dentro del texto, se ocultaba el artículo entero.
- **Enlaces**: al copiar, ahora también se quita `ttclid`, y el resto del enlace queda intacto. Antes se recodificaba, y eso puede romper enlaces firmados.
- **Enlaces**: los botones "Copiar enlace" de los sitios también se limpian, y el texto copiado conserva negritas, enlaces y tablas.
- **Enlaces**: un rastreador con paréntesis o corchetes, como `utm_campaign=(x)`, dejaba el enlace copiado roto, y se perdía el punto o la coma que venía después.
- **Enlaces**: ya no se quita `campaign_id`, que en muchos sitios identifica la página.
- **YouTube** (Pro y Developer): Shorts seguía en el menú lateral, y la cuadrícula de la portada quedaba corrida unos píxeles.
- **Notificaciones**: algunos sitios abrían el diálogo por otra vía, la suscripción a avisos push.
- **Pausar aquí** y **Permitir anuncios**: en algunas cargas la red seguía bloqueando parte de la página.
- **Notas** (Developer): si un guardado fallaba, los siguientes tampoco se guardaban hasta reabrir el panel. Un doble clic en Guardar ya no la duplica.
- **Notas** (Developer): con el panel y las notas al lado abiertos a la vez, un guardado podía borrar el del otro, y las notas al lado podían quedar sin actualizar. Un doble clic en Borrar ya no borra sin confirmar.
- **Permitir anuncios** (Developer): el cambio ahora llega a las demás pestañas abiertas del sitio.

**Interno**
- Pruebas automáticas de las tres ediciones en Chromium, en cada subida a GitHub.

## 2.4.0

**Nuevo**
- **Panel rediseñado** en las tres ediciones: más compacto, con los tweaks en dos columnas.
- **Personalizar**: elige qué se ve en el panel. Lo que ocultes sigue funcionando.
- **Color libre** (Developer): cualquier color, en lugar de seis fijos.
- **Imagen de fondo** (Developer), con visibilidad ajustable. Se guarda reducida y solo en tu navegador.

**Corregido**
- **YouTube** (Pro y Developer): los anuncios y mixes ocultos dejaban huecos en la portada. Ahora los videos siguientes ocupan su lugar.
- **Tablas a CSV** (Developer): en páginas con muchas tablas muestra las 5 más grandes y un botón para ver el resto. Ya no lista las tablas que solo envuelven a otras, y lee las filas solo al descargar, no al abrir la pestaña.
- **Enlaces**: al copiar, quitaba el parámetro `si` en cualquier sitio. Ahora solo en YouTube y Spotify, donde es rastreo.
- **Video** (Pro y Developer): los atajos no respondían en Mac, y se activaban al escribir en algunos campos de texto.
- El README recomendaba uBlock Origin, que ya no funciona en Chrome. Ahora indica uBlock Origin Lite.

## 2.3.0

**Nuevo**
- **Nook Developer**, tercera edición gratuita: perfiles, notas, calculadora, tablas a CSV, cuentagotas, autoplay, contador de bloqueos, anuncios por sitio, y color, alto contraste y tamaño del panel.

Lite y Pro no cambian respecto a la 2.2.0.

## 2.2.0

**Nuevo**
- Dos ediciones gratuitas: **Nook Lite** (lo esencial) y **Nook Pro** (todo), cada una con su icono.
- **Búsqueda**, **Flotantes** y **Movimiento** (Pro).
- Política de privacidad y aviso legal.

**Corregido**
- El README anunciaba compatibilidad con Firefox sin haberla probado. Se retira.

## 2.1.0

**Nuevo**
- **Pausar en este sitio**: un botón en el panel apaga Nook solo en la web actual.
- **Enlaces** también quita los parámetros de rastreo más comunes al abrir una página, no solo al copiar.

**Mejorado**
- **Anuncios**: de 58 a 5.398 dominios, seleccionados de EasyList y EasyPrivacy, con 249 excepciones para no romper sitios.

**Eliminado**
- **Rendimiento**: en pruebas con 600 imágenes no evitó ninguna descarga ni redujo el tiempo de carga.

## 2.0.1

**Corregido**
- **YouTube**: ocultar la reproducción automática dejaba un hueco en la barra del reproductor. También se oculta el botón Descargar en su formato actual.
- **Twitch**: Prime Loot vuelve a ocultarse, y los paneles de extensiones bajo el stream ya no desaparecen.
- **Cookies**: ya no altera el scroll de todas las webs, solo cuando lo bloquea un gestor de cookies conocido. Tampoco oculta elementos ajenos cuyo texto contiene "cookie".

## 2.0 — Nook

El proyecto cambia de nombre (antes LiteKit) y se reorganiza alrededor de una idea: tweaks pequeños e independientes.

**Nuevo**
- Tweak **Twitch**: oculta banners de subs y Drops, Prime Loot, overlays sobre el video y carruseles promocionales.
- Tweak **Enlaces**: limpia parámetros de rastreo de las URLs al copiar.
- Tweak **Video**: velocidad y Picture-in-Picture por teclado (apagado por defecto).
- Panel e icono rediseñados, con tema claro y oscuro automático.

**Mejorado**
- **YouTube**: ahora también oculta Shorts, pantallas finales, tarjetas, marca de agua, mixes y botones promocionales.
- **Cookies**: elimina las capas oscuras huérfanas y restaura el scroll bloqueado.
- **Rendimiento**: no difiere las imágenes visibles al cargar (mejor LCP) y aplica `content-visibility` solo a bloques largos y lejanos.
- **Anuncios**: colapsa los contenedores vacíos; lista reorganizada en anuncios y rastreadores, sin dominios redundantes.
- Helper `_toggle.js` compartido: los tweaks de solo CSS quedan en una línea cada uno.

**Eliminado**
- Modo oscuro por inversión de color.
- Clic para eliminar elementos.

## 1.0 — LiteKit

Primera versión: bloqueador de anuncios, modo oscuro, clic para eliminar, limpieza de YouTube, carga diferida, cookies y notificaciones.
