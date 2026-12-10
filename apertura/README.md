# Prohibido Prohibir — luz, censura y vacío

Apertura audiovisual de 24 segundos, seguida por un campo blanco interactivo sin límite de tiempo. La presentación editorial del proyecto y los colaboradores está en `dist/proyecto.html`, accesible desde el campo blanco. La invitación tiene su propio acceso en `dist/invitacion.html`, con información de ejemplo; el contacto y las condiciones de participación quedan pendientes de definición.

## Recorrido

- 0–9 s: el campo cromático vuelve a 30 cambios por segundo (frente a los 5 de la revisión anterior). La paleta rápida se selecciona a mano: carmesí, IKB digital exacto `#002FA7`, violeta, ámbar y cobalto. Las figuras usan colores de esa misma paleta en lugar de gris. No se normalizan los colores al dibujarlos. Rojo puro `#E51B2B`, naranja `#FF5A00`, IKB, negro y blanco aparecen como nueve acentos de 67 ms separados un segundo. Las figuras cambian de posición, giro y escala cada 67 ms, con contraste de luminancia acotado.
- 9–10,2 s: corte al blanco absoluto y silencio. El sonido original de los flashes termina en el segundo 9.
- 10,2–10,85 s: el cartel oficial completo aparece de golpe, grande, sobre blanco; mantiene su geometría, colores, símbolo y letras. Es una única aparición fija de 650 ms.
- 10,85–12,2 s: desaparece el cartel y queda blanco.
- 12,2–15,4 s: «PROHIBIDO PROHIBIR!» con las letras rojas originales, completo e inmóvil, rodeado de márgenes.
- 15,4–18,1 s: marca negra de Broyer du Noir., aislada en el futuro lugar de la incisión. El crédito aparece pequeño y separado, al pie.
- 18,1–20,8 s: la marca de La Societe Depressive. ocupa ese mismo lugar y conserva el mismo encuadre del crédito.
- 20,8–22,25 s: el perfil original se imprime en negro, pequeño, en la misma posición.
- 22,25–24 s: blanco absoluto. Los cambios posteriores al segundo 9 son cortes secos entre imágenes quietas; las letras y marcas no se mueven ni se disuelven.
- Desde 24 s: corte al blanco y silencio. Durante 2,8 segundos no hay ningún elemento visible. Después aparece una incisión negra de hasta 136 px de ancho, situada al 64% del ancho y al 43% del alto. En móvil se adapta al ancho disponible. El resto de la superficie permanece blanco.
- Mantener pulsada la incisión aumenta la tensión lentamente, ensancha la abertura y alimenta una huella roja. Arrastrar desvía la abertura y el recorrido del derrame. Al soltar, la presión cede despacio, pero el corte conserva una abertura más profunda y la tinta continúa descendiendo durante varios segundos. Cada intervención acumula más rojo; la huella no se borra durante esa entrada. El líquido se reúne primero en puntos distintos del borde; cuando su peso vence la adhesión, cada gota desciende lentamente y deposita un rastro. Se usa un modelo acotado de volumen, peso, viscosidad y adhesión, con cantidades conservadas entre el borde, la gota y la película que deja. El frente del líquido se mueve de forma independiente; las coordenadas y anchuras del rastro depositado no se estiran ni se desplazan al añadir más líquido. Los recorridos cercanos se atraen hacia la película ya húmeda; al tocarse, el líquido se reúne y se transfiere gradualmente. El flujo conserva gotas de distinto tamaño y recorridos desiguales, sin chorros proyectados, partículas aleatorias, parpadeos ni sacudidas. La caída y el volumen están acotados para conservar los márgenes blancos; al agotarse el líquido pendiente, el movimiento se detiene y la huella permanece.
- Tras unos segundos, aparece el nombre en tamaño mínimo, separado de la incisión y rodeado de márgenes amplios. Una indicación discreta, «mantén», desaparece cuando se realiza la primera intervención.
- El blanco no tiene cuenta atrás, fotos, videos, gritos, música ni un cierre automático. La persona decide cuánto tiempo permanece ahí.

La apertura usa únicamente el nombre del proyecto y los créditos de los colaboradores; se retiraron las dos frases editoriales anteriores. El texto de la presentación es una propuesta editorial basada en la intención del proyecto descrita por su autor; los documentos de identidad aportan marcas y colores, no un manifiesto.

Los cambios cromáticos rápidos tienen contraste ajustado; esta implementación no constituye una certificación de accesibilidad frente a fotosensibilidad. La preferencia de movimiento reducido permite entrar directamente al blanco, sin apertura ni sonido, con respuestas inmediatas a los gestos y sin animación autónoma. En ese modo, cada intervención deja una huella acumulativa de forma inmediata; al soltar no hay derrame animado.

## Entrada y reproducción

Una pantalla negra muestra únicamente **Entrar** y **Sonido y luces**. El gesto activa Web Audio e inicia la secuencia. La preferencia de movimiento reducido del sistema se respeta automáticamente al pulsar Entrar: abre el campo blanco en silencio y con respuesta estática al gesto. No hay un segundo botón de entrada ni un acceso editorial previo. No se intenta eludir las restricciones de reproducción automática del navegador.

Durante los primeros 24 segundos no hay controles visibles ni reacciones al ratón, al tacto o a Espacio. En el campo blanco, la incisión ofrece una zona de interacción de hasta 156 × 72 px, ajustada al ancho de la pantalla, para ratón y tacto. Con teclado, Tab enfoca la incisión y mantener Espacio o Intro produce la misma tensión. Las instrucciones completas están disponibles para lectores de pantalla. El logotipo oficial aparece desde los 7 s de blanco; a los 9 s se ofrece **Leer el proyecto**, oculto también al teclado hasta ese momento. Ambos aparecen inmediatamente con movimiento reducido. La presentación se prepara en segundo plano durante la apertura. **Leer el proyecto** la muestra en el mismo documento, sobre el mismo blanco: la huella se desvanece y el nombre pequeño se convierte en el encabezado durante 900 ms. El símbolo, la navegación y el texto acompañan ese cambio con una aparición gradual. No se recarga la página ni se reproduce sonido. El movimiento reducido hace el cambio inmediato. El campo queda pausado; volver a la experiencia o usar Atrás recupera la incisión y la huella acumulada. La dirección `proyecto.html` conserva su acceso directo y su lectura sin JavaScript. Si la preparación falla, el enlace usa esa navegación normal.

Escape corta la reproducción o cancela el gesto activo y vuelve a la entrada. Cambiar de pestaña o abandonar la página también detiene la experiencia; no se reanuda sin otra entrada explícita. Una nueva entrada reinicia las marcas del campo blanco; volver desde la presentación conserva las marcas. Se conserva la preferencia de movimiento reducido. Si falla la activación del audio, se muestra el error en la entrada y permite reintentar.

Los primeros 9 segundos conservan exactamente sus drones y ruido filtrado. Desde el segundo 9 se corta la salida y se suspende AudioContext. La aparición del cartel, los nombres, los créditos y el campo blanco permanecen en silencio. No contiene grabaciones humanas ni sonidos tomados de archivos históricos.

Las marcas se precargan al abrir la página. Entrar activa Web Audio en el gesto y espera la carga de los recursos antes de iniciar el tiempo. Si falla una marca de la apertura, se muestra un error recuperable en la entrada. La presentación mantiene su dirección propia para acceso directo.

## Invitación

En el campo blanco, **La invitación** aparece junto a **Leer el proyecto** a los 9 s, sin modificar el modelo de la incisión ni el flujo. En la presentación se accede desde **Invitación** en la navegación y desde **Abrir la invitación**, al final de los colaboradores. La invitación tiene también dirección propia, `invitacion.html`, que lleva directamente a ella: es la que conviene usar en enlaces y códigos QR. Es la misma para cualquier persona; no lleva nombres.

Aceptar la invitación es intervenir. Desde el campo blanco o la presentación, el acceso corta inmediatamente a negro y pausa la superficie anterior.

- 180 ms de negro y, después, «TE NECESITAMOS» fijo durante 1,9 s.
- Corte a la mano sobre negro. La mano espera: «Pon tu mano.» aparece a los 700 ms. Mantener pulsada la mano con el ratón, con uno o varios dedos, o con Espacio o Intro cuando la mano tiene el foco, revela una huella roja bajo cada contacto. Las órdenes cambian a «Mantén.» y «No sueltes.»; si se suelta antes de tiempo, «Otra vez.». La superficie tiembla y, en Android, el teléfono vibra cada vez más deprisa. Con un dedo, el pacto se sella a los 2,6 s; cada dedo más lo acelera. Cada huella se genera por procedimiento: es distinta en cada visita y conserva su forma a cualquier tamaño.
- Al sellar, corte seco a blanco: «ESTO YA NO SE BORRA.» y un código de cuatro caracteres. La tinta se acumula en el tramo más bajo del borde de la huella principal y desciende una gota. A los 3,6 s, corte a la información.
- Partes de la información están tapadas con barras de rotulador negro; frotar una barra la borra y descubre el texto en rojo. Deslizar en vertical sobre una barra desplaza la página. **Quitar la censura** lo descubre todo de una vez; los lectores de pantalla leen el texto sin necesidad de frotar.
- **Tu huella** genera una tarjeta PNG de 1080 × 1920 con «TE NECESITAMOS», las huellas en la disposición del gesto, la gota y el símbolo. **Compartir imagen** aparece donde el navegador permite compartir archivos, normalmente en el móvil; **Guardar imagen** la descarga. Quien salta la mano con **Ver la invitación** encuentra **Dejar mi huella**, que vuelve a la mano.

No hay sonido ni disoluciones: cada cambio es un corte seco. Con movimiento reducido, **Continuar** sustituye a los cambios automáticos, la superficie no tiembla y la gota aparece ya detenida. Sin JavaScript, la dirección propia presenta directamente la información, sin censura ni tarjeta.

Volver o Escape recupera la superficie anterior, su posición de lectura y las marcas del campo blanco. Atrás y Adelante conservan este recorrido. Cada apertura empieza de nuevo, sin huella y con la censura intacta. Nada se guarda ni se envía: la huella y la tarjeta existen solo en el navegador de quien las hace.

El texto está señalado como **Información provisional** y **Texto de ejemplo**. Formato, lugar, fecha y contacto figuran por definir, también bajo la censura; no se inventan condiciones ni datos de personas. Cuando haya fecha, basta marcarla con `data-card="when"` en `dist/invitacion.html` para que la tarjeta la incluya.

La mano es una fotografía de Melchior Damu publicada en Unsplash («Right person's palm», https://unsplash.com/photos/IvTCN1H4X1k), bajo la [licencia de Unsplash](https://unsplash.com/license): se puede usar y modificar gratis, sin pedir permiso ni dar crédito obligatorio. La copia web, `dist/assets/invitation/mano-abierta.webp`, pasa el fondo a negro puro, gira la foto 26° y la recorta en cuadrado. El original y el detalle del ajuste están en `source-art/mano-melchior-damu-unsplash.jpg` y `source-art/mano-abierta.md`.

## Ejecución local

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Abrir `http://127.0.0.1:4173/`, o `http://127.0.0.1:4173/invitacion.html` para ir directamente a la invitación. No requiere instalación ni compilación.

## Archivos

- `dist/index.html`: capas visuales y controles.
- `dist/style.css`: composición, tipografías del sistema y adaptación a móvil.
- `dist/proyecto.html` y `dist/proyecto.css`: presentación editorial y créditos de Broyer du Noir. y La Societe Depressive., con lectura y navegación nativas sin JavaScript.
- `dist/assets/brand/`: marcas originales optimizadas y símbolo vectorial extraído fielmente del PDF del proyecto.
- `dist/sequence.js`: tiempos de los flashes, la irrupción del cartel, los nombres, los créditos y las pausas blancas.
- `dist/light-field.js`: campos cromáticos a pantalla completa y figuras fugaces.
- `dist/experience.js`: dibujo Canvas 2D y ciclo de reproducción.
- `dist/project-reading.js`: preparación editorial, transición del nombre sobre blanco, pausa sin borrar la huella y navegación con historial.
- `dist/invitacion.html` y `dist/invitation.css`: la invitación (llamado, mano, huella, información provisional con censura y tarjeta), en su dirección propia y como capa sobre el campo blanco y la presentación.
- `dist/invitation.js` y `dist/invitation-entry.js`: interrupción sobre negro, pausa de la superficie anterior, historial y regreso; en su dirección propia, la invitación ocupa la página.
- `dist/pact.js`: actos de la invitación (llamado, mano, huella y lectura) y foco.
- `dist/pact-hand.js`: contactos sobre la mano, presión, temblor, vibración, sellado y gota de tinta.
- `dist/fingerprint.js`: huellas por procedimiento, con presilla o espiral, crestas, poros, presión y acumulación de tinta.
- `dist/censor.js`: barras de censura que se borran al frotar.
- `dist/pact-card.js`: tarjeta PNG para guardar o compartir.
- `dist/typography.js`: precarga y composición de las marcas oficiales, adaptadas sin deformación a cada pantalla.
- `dist/white-space.js`: incisión permanente, resistencia al gesto, acumulación y entrada por ratón, tacto y teclado.
- `dist/liquid-flow.js`: volumen del líquido, adhesión al borde, descenso viscoso y depósito permanente del rastro.
- `dist/sound.js`: sonido original de los flashes y corte a silencio en el segundo 9, con control de ganancia y compresión.
- `dist/assets/*.mp4`: bucles de la revisión anterior, conservados como recursos de trabajo. La página ya no los carga ni reproduce.
- `source-art/mano-melchior-damu-unsplash.jpg`: fotografía original de la mano (Melchior Damu, Unsplash).
- `source-art/mano-abierta.md`: crédito, licencia y ajustes de la copia web de la mano.
- `source-art/nightmare-triptych.png`: imagen original generada para la segunda versión.
- `source-art/nightmare-triptych.prompt.txt`: prompt completo de esa imagen.
- `render-films.sh`: reproducción de los tres bucles con FFmpeg.

## Referencia cromática conservada

Se analizó el archivo local `Colors Epilepsy Warning.mp4`: 1280×720, 20,07 s, 29,97 fps, 599 fotogramas decodificados. Hay 597 cambios grandes de color, con separaciones predominantes de 33,37 ms, alternando RGB a pantalla completa. El archivo no se incluye ni se reproduce en el sitio.

Se localizaron en YouTube `Colors (epilepsy warning)` (Deco Deco, https://www.youtube.com/watch?v=pDEdiyU1i70) y `Hyper Speed Color Changing` (Alex Voxel, https://www.youtube.com/watch?v=jft57_u2geU). El primer reproductor no permitió la reproducción; la segunda referencia sí se observó, con campos de color planos que llenan el cuadro. Las mediciones de frecuencia proceden exclusivamente del MP4 aportado.

La revisión conserva los cambios cromáticos a pantalla completa a 30 cuadros por segundo, con una paleta cromática de luminancia acotada entre los colores rápidos. El IKB aparece también en la alternancia rápida; rojo intenso, naranja puro, negro y blanco son acentos separados. No reproduce la intensidad del estrobo RGB original. Referencia técnica: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
