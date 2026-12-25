# Guía

FollowGraphy compara las exportaciones de tu cuenta de Instagram: cada una es una instantánea de tus seguidores y de las cuentas que sigues, en el día en que la pediste.

Los textos en español los ha traducido Claude, una inteligencia artificial. Si encuentras un error o algo que no cuadra, [avísanos](#informar-de-un-problema) o [propón una corrección](https://github.com/mirko-pagliai/followgraphy/blob/main/CONTRIBUTING.md#translations) (en inglés).

## Abre tu primera instantánea

Desde una computadora, en el navegador:

1. En Instagram, abre el [Centro de cuentas](https://accountscenter.instagram.com/) (en algunas cuentas ya se llama **Cuenta de Meta**).
2. Elige **Tu información y permisos**, luego **Exportar tu información** y **Crear exportación**.

   ![Exportar tu información, con el botón Crear exportación (Instagram en inglés)](../img/guide/create-export.png)

3. Selecciona el perfil que quieras, si aparece más de uno, y luego **Exportar al dispositivo**.
4. Elige **Personalizar información**, desmarca todo, selecciona los datos que necesites de esta lista y pulsa **Guardar**. Entre paréntesis está el nombre en inglés, el de las imágenes, porque en tu Instagram el nombre en español puede ser un poco distinto:

   - **Seguidores y seguidos** (Followers and following), el único **obligatorio**: todas las listas, las comparaciones y los gráficos. Ya incluye las solicitudes pendientes, los mejores amigos y los favoritos.
   - **Me gusta** (Likes), opcional: cuántos me gusta has dado a las publicaciones y los comentarios de cada cuenta.
   - **Comentarios** (Comments), opcional: cuántos comentarios has dejado a cada cuenta.
   - **Interacciones con historias** (Story interactions), opcional: cuántos me gusta has dado a las historias de cada cuenta.
   - **Estadísticas anteriores de Instagram** (Past Instagram insights), opcional y solo para cuentas profesionales: la página **Público**, con edad, género, ciudades y países de tus seguidores, y cuántos empezaron y dejaron de seguirte en unos 90 días.

   La página es larga: **Comentarios**, **Me gusta** e **Interacciones con historias** están en "Tu actividad en Instagram" (Your Instagram activity), **Seguidores y seguidos** en "Conexiones" (Connections) y **Estadísticas anteriores de Instagram** en "Información registrada" (Logged information). Si seleccionas también otros datos, o todos, no pasa nada: la app los ignora, siempre que el zip no supere los 500 MB. Pero, solo con los datos que necesitas, la exportación ocupa menos y está lista antes.

   ![Comentarios, Me gusta e Interacciones con historias seleccionados, en Tu actividad en Instagram (Instagram en inglés)](../img/guide/activity.png)

   ![Seguidores y seguidos seleccionado, en Conexiones, y Estadísticas anteriores de Instagram, en Información registrada (Instagram en inglés)](../img/guide/connections-and-insights.png)

5. Elige **Intervalo de fechas** y selecciona **Desde el principio** (o el intervalo más amplio disponible).
6. Elige **Formato** y selecciona **JSON**.
7. Pulsa **Iniciar exportación**. Cuando la exportación esté lista, recibirás un correo y encontrarás el archivo para descargar en la misma sección.

   ![Confirmación de la exportación, con los datos elegidos, Desde el principio y JSON (Instagram en inglés)](../img/guide/confirm-export.png)

8. Descarga el archivo zip en tu dispositivo, sin descomprimirlo.
9. Pulsa **Abrir archivos** y selecciona el zip.

Si falta un dato opcional, la app funciona igual: simplemente no ves esa parte. Los me gusta y los comentarios aparecen en las listas, que puedes ordenar por **Más interacciones**, y solo abarcan el intervalo de fechas de la exportación.

Tienes cuatro días para descargar el archivo. Es posible que el navegador hable de "subir" archivos: solo se leen y no salen de tu dispositivo.

**La app solo lee exportaciones en formato JSON.** Si elegiste HTML, repite la exportación.

Si no cambias el intervalo de fechas, Instagram exporta solo el último año.

## Abrir más instantáneas

Repite la exportación y abre el nuevo zip de la misma manera. También puedes seleccionar más de uno, o arrastrarlos hasta la página.

Si reúnes los zips en una carpeta, pulsa **Abrir carpeta** y selecciónala: se leen todos juntos, y las instantáneas que ya tienes no se duplican. En este caso no cambies el nombre de los zips, porque la app los reconoce por él. Si descargaste la app, ya hay una carpeta para ellos, *snapshots*.

Las instantáneas que abriste siguen ahí la próxima vez que abras la app, en el mismo navegador.

## Comparar dos instantáneas

Con una instantánea ves quién no te sigue de vuelta. **Necesitas al menos dos para ver quién dejó de seguirte**, así que repite la exportación cuando quieras saber qué ha cambiado.

La app compara la última instantánea con la anterior. Para elegir otras, usa **Instantánea** y **Comparar con**, encima de las listas. En una pantalla pequeña, abre primero **Listas e instantáneas**.

Haz clic en un nombre de usuario para ver su historial en todas tus instantáneas.

## Dónde están tus datos

Las instantáneas, los marcadores y los ajustes se guardan en el navegador que estás usando, y en ningún otro sitio.

**Cada navegador tiene sus propios datos.** No los encontrarás en otro navegador, en otro perfil del mismo navegador ni en otro dispositivo. La app en línea y una copia descargada tampoco los comparten. Para llevártelos:

1. En el primero, abre **Marcadores** y pulsa **Exportar marcadores**.
2. En el otro, abre los mismos zips y el archivo de marcadores que acabas de exportar.

En una ventana privada, los datos se pierden al cerrarla.

Si se borran los datos del navegador:

- **Las instantáneas** se recuperan abriendo de nuevo los zips, así que consérvalos.
- **Los marcadores** solo se recuperan si los exportaste. Guarda el archivo en la misma carpeta que los zips: se lee junto con ellos. Si hay varios archivos, para cada cuenta vale el cambio más reciente.

Para empezar de cero, abre **Marcadores** y pulsa **Quitar todos**: se pierden los marcadores y las notas de la cuenta que se muestra, y los archivos de marcadores antiguos no los recuperan. Después exporta de nuevo los marcadores: si más adelante se borran los datos del navegador, el archivo nuevo es el que hace que sigan quitados.

## Privacidad

- **Tus datos no se envían a ninguna parte.** La app lee los zips en tu dispositivo. No hay que crear ninguna cuenta, no recoge estadísticas ni te rastrea, y el navegador bloquea sus conexiones a cualquier servidor.
- **Nunca inicia sesión en Instagram** ni te pide la contraseña. Del zip solo lee las listas de seguidores, seguidos, cuentas que dejaste de seguir hace poco, solicitudes pendientes, mejores amigos y favoritos y, si los exportaste, las estadísticas del público y tus me gusta y comentarios. Los me gusta y los comentarios solo se cuentan, para cada cuenta de las listas: su contenido no se guarda.
- **Si la usas en línea,** la página viene de GitHub, que recibe tu dirección IP como cualquier sitio web. Tus zips no se envían allí.
- **Los enlaces solo se abren si haces clic en ellos.** A partir de ahí estás en otro sitio web, como Instagram o GitHub.

De qué no puede protegerte la app:

- Los datos guardados no están cifrados: quien pueda usar tu perfil del navegador puede verlos. Lo mismo vale para los zips, los archivos de marcadores y las listas exportadas.
- Las extensiones del navegador con permiso para leer la página también pueden ver tus datos. Con una copia descargada, necesitan acceso a los archivos locales.
- Si usas una copia descargada, el navegador puede permitir que otras páginas locales lean el mismo almacenamiento: abre solo archivos HTML locales en los que confíes.

Los zips, el archivo de marcadores y las listas exportadas contienen también nombres de usuario de otras personas: ten cuidado con dónde los copias.

## Límites

- Las cuentas desactivadas pueden aparecer entre las que dejaron de seguirte: la exportación no permite distinguirlas.
- Los gráficos usan una sola instantánea, y una exportación solo contiene las cuentas que siguen ahí: quienes te siguieron y luego dejaron de hacerlo no se cuentan.
- Los cambios de nombre de usuario se deducen de la fecha de seguimiento, así que necesitan tu confirmación.
- La app funciona en versiones recientes de Chrome, Brave y Firefox en una computadora.

## Informar de un problema

¿Algo no funciona o tienes una idea? [Abre una issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): solo necesitas una cuenta gratuita de GitHub.

- **Escribe solo en inglés.** Las issues en otros idiomas no se tendrán en cuenta.
- Mira antes las [issues existentes](https://github.com/mirko-pagliai/followgraphy/issues): puede que la tuya ya esté.
- Di qué hiciste, qué esperabas y qué ocurrió en su lugar.
- Indica tu navegador, tu dispositivo y la versión de la app, que aparece al final de la página.
- **No adjuntes nunca tu exportación de Instagram ni tu archivo de marcadores**, y oculta los nombres de usuario en las capturas de pantalla: las issues son públicas, y esos archivos contienen datos personales, también de otras personas.
