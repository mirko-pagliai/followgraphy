# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

[English](README.md) · [Italiano](README.it.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Muestra cómo cambian con el tiempo tus seguidores de Instagram, a partir de los archivos zip que obtienes con "Exportar tu información" de Instagram.

*FollowGraphy* funciona por completo en tu navegador: no envía tus datos a ninguna parte y los mantiene en tu dispositivo. No hay que instalar nada, registrarse ni crear una cuenta, y no utiliza las credenciales de tu cuenta de Instagram (consulta [Privacidad](#privacidad)).

*FollowGraphy* nació porque muchos sitios web y apps parecidos ofrecen gratis solo las funciones básicas y cobran por las demás, pueden pedirte que les envíes tus datos y trabajan con una o dos instantáneas a la vez. Aquí todas las funciones son gratuitas, tus datos no salen de tu dispositivo y puedes conservar todas las instantáneas que quieras y compararlas entre sí.

Es gratuita y de código abierto: cualquiera puede usarla, estudiarla, modificarla y compartirla, según la [licencia MIT](LICENSE).

***FollowGraphy* no tiene relación con Instagram ni con Meta.**

![Resumen con datos inventados (app en inglés)](docs/screenshot-en.png)

## Funciones

- **Listas:** quién no te sigue de vuelta, a quién no sigues de vuelta, mutuos, solicitudes pendientes. En cada lista puedes buscar, ordenar y filtrar por marcador y, en "No te siguen de vuelta", ocultar las cuentas que sigues desde hace poco. Una etiqueta indica quién está entre tus mejores amigos o favoritos en Instagram.
- **Comparación entre dos instantáneas:** quién dejó de seguirte, nuevos seguidores, quién volvió a seguirte, a quién ya no sigues.
- **Historial de una cuenta:** haz clic en un nombre de usuario para ver cuándo esa cuenta empezó a seguirte, cuándo dejó de hacerlo y si volvió, a partir de todas tus instantáneas. Cuando no se conoce el día exacto, ves las dos instantáneas entre las que ocurrió.
- **Evolución:** dos gráficos. Cuántos días tardan las cuentas en seguirte de vuelta, para saber cuánto esperar antes de decidir que alguien no lo hace, y los nuevos seguidores por semana o por mes.
- **Tus me gusta y comentarios:** cuántos has dejado a cada cuenta, si también los exportas, para saber a quién echarías de menos antes de dejar de seguirlo. También puedes ordenar las listas según ellos.
- **Público:** edad, género, ciudades y países de tus seguidores, y cuántos has ganado y perdido en unos 90 días. Solo para cuentas profesionales que exportan también sus estadísticas.
- **Marcadores:** lista blanca, por dejar de seguir, más tarde, desactivada, y además una nota libre. "Por dejar de seguir" se comprueba con cada nueva instantánea, y la app te avisa si una cuenta de la lista blanca deja de seguirte. Puedes seleccionar varias cuentas, o todas las que coinciden con la búsqueda y los filtros, y marcarlas juntas.
- **Exportación a CSV:** cada lista se puede guardar en un archivo para Excel y otras hojas de cálculo, con enlace al perfil, fecha, marcador y nota. Contiene todas las cuentas que coinciden con la búsqueda y los filtros.
- **Cambios de nombre:** la app los propone; si los confirmas, el marcador pasa al nuevo nombre de usuario.
- **Idiomas:** inglés, italiano, español, portugués de Brasil, alemán y francés. Por defecto la app sigue el idioma del navegador, o puedes elegir uno en el menú. Los textos en italiano son de Mirko Pagliai, el autor; los textos en español, portugués, alemán y francés los ha traducido Claude, una inteligencia artificial. Si encuentras un error o algo que no cuadra, consulta [Problemas y sugerencias](#problemas-y-sugerencias).
- **Tema claro y oscuro:** el de tu sistema, o el que elijas.

![Cuentas que no te siguen de vuelta, con datos inventados (app en inglés)](docs/screenshot-list-en.png)

![Evolución, con datos inventados (app en inglés)](docs/screenshot-trends-en.png)

## Primeros pasos

**Abre [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/es.html)** y sigue los pasos de la página. La [guía](docs/guide.es.md), que también encuentras allí, muestra cómo exportar tus datos de Instagram. **Elige el formato JSON:** es el único que lee la app.

El único dato obligatorio de la exportación es **Seguidores y seguidos**. Los demás son [opcionales](docs/guide.es.md#abre-tu-primera-instantánea): si faltan, simplemente no ves las partes que dependen de ellos.

- **Me gusta**, **Comentarios** e **Interacciones con historias** añaden a cada cuenta tus me gusta y comentarios.
- **Estadísticas anteriores de Instagram** añade la página **Público**, para las cuentas profesionales.

Si la exportación contiene también otros datos, no pasa nada: *FollowGraphy* los ignora.

Si prefieres una copia en tu computadora, que también funciona sin conexión:

1. Abre las [versiones publicadas](https://github.com/mirko-pagliai/followgraphy/releases) y, en "Assets" de la más reciente, descarga el zip cuyo nombre empieza por `followgraphy-`. Descarga el zip de la versión, no el código fuente: a este le faltan las bibliotecas, que hay que instalar con `npm install` (consulta [CONTRIBUTING.md](CONTRIBUTING.md), en inglés).
2. Descomprímelo y haz doble clic en `index.html`.
3. Para tener juntos todos tus zips de Instagram, ponlos en la carpeta `snapshots`, que está para eso, y selecciónala con **Abrir carpeta**.

El sitio web y la copia descargada guardan los datos por separado: lo que abres en uno no aparece en la otra.

## Privacidad

*FollowGraphy* trabaja solo en tu dispositivo: no envía nada, no recoge estadísticas, no te rastrea y nunca te pide la contraseña de Instagram. La [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) de `index.html` hace que el navegador bloquee las conexiones a cualquier servidor.

La guía explica también [de qué no puede protegerte](docs/guide.es.md#privacidad).

## Problemas y sugerencias

¿Algo no funciona o tienes una idea? Consulta [cómo informar de ello](docs/guide.es.md#informar-de-un-problema), solo en inglés. **No adjuntes nunca tu exportación de Instagram ni tu archivo de marcadores:** las issues son públicas.

¿Quieres ayudar con el código o las traducciones? Consulta [CONTRIBUTING.md](CONTRIBUTING.md) (en inglés).

## Licencia

*FollowGraphy* es software gratuito y de código abierto, publicado con la [licencia MIT](LICENSE). Puedes usarla, modificarla y redistribuirla, también con fines comerciales, siempre que conserves el aviso de copyright y la licencia. Se ofrece sin ninguna garantía.

La app utiliza bibliotecas de terceros, también de código abierto, que en la copia descargada están en la carpeta `lib`: Bootstrap, Bootstrap Icons, jQuery (slim) y JSZip, cada una con su propia licencia.
