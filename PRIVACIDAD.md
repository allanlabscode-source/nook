# Política de privacidad de Nook (Lite, Pro y Developer)

Última actualización: 29 de diciembre de 2026

**Nook no recopila, vende ni comparte datos personales.** No tiene servidores, cuentas, analítica ni telemetría, y su código no envía información a ninguna parte.

## Qué guarda, y dónde

Todo queda en tu navegador (`chrome.storage.local` y el almacenamiento local del panel). El autor no puede verlo.

| Dato | Para qué |
|---|---|
| Qué tweaks están encendidos | Recordar tu configuración |
| Sitios en pausa | No actuar en ellos |
| Sitios con anuncios permitidos (Developer) | No bloquear anuncios en ellos |
| Qué opciones ocultaste en el panel | Mantenerlas ocultas |
| Perfiles, últimas 10 operaciones de la calculadora, colores recogidos y aspecto del panel (Developer) | Recordarlos |
| Imagen de fondo que elijas, en una copia reducida y sin metadatos; si es una animación, también el archivo original (Developer) | Mostrarla en el panel |
| Notas, con la dirección, el título y la hora de la página donde las guardaste (Developer) | Mostrártelas |

Las notas se guardan sin cifrar: quien use tu perfil del navegador puede leerlas. No anotes contraseñas.

Las páginas que visitas no reciben tus notas.

Se borra al desinstalar la extensión.

## Qué procesa sin guardarlo

- **Dirección de la página:** se compara con tu lista de sitios en pausa. Al abrir el panel, se muestra el dominio actual.
- **Texto que copias:** si contiene enlaces, se quitan los parámetros de rastreo antes de llegar al portapapeles.
- **Tablas de la página (Developer):** al abrir la pestaña Útiles se leen sus nombres y medidas; el contenido, solo si descargas el archivo.
- **Peticiones de red:** las filtra el propio navegador con reglas fijas. Nook no recibe esas peticiones.

## Permisos

| Permiso | Motivo |
|---|---|
| `storage` | Guardar la configuración |
| `declarativeNetRequest` | Bloquear anuncios y limpiar enlaces |
| `scripting` (Developer) | Leer tablas y abrir el cuentagotas |
| `sidePanel` (Developer) | Mostrar las notas al lado de la web |
| Acceso a sitios | Aplicar los tweaks en las páginas |

## Uso limitado

El uso de información por parte de Nook cumple la política de datos de usuario de Chrome Web Store, incluidos los requisitos de uso limitado (*Limited Use*).

## Terceros

La descarga y las consultas se hacen en GitHub, que aplica su propia política de privacidad.

## Cambios y contacto

Los cambios se publican en este archivo, con su historial. Consultas: [Issues del proyecto](https://github.com/allanlabscode-source/nook/issues). Es un canal público: no incluyas datos personales.
