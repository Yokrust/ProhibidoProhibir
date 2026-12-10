# Mano abierta — fotografía de la invitación

Fotografía de Melchior Damu, «Right person's palm», publicada en Unsplash en agosto de 2018:
https://unsplash.com/photos/IvTCN1H4X1k

Licencia: [Unsplash License](https://unsplash.com/license). Permite descargar, copiar, modificar y usar la foto gratis, también con fines comerciales, sin pedir permiso ni dar crédito; no permite venderla sin una modificación significativa ni reunir fotos de Unsplash para un servicio parecido. El crédito no es obligatorio, pero se agradece.

El original descargado, de 3120 × 3946 px, es `mano-melchior-damu-unsplash.jpg`. La copia web, `dist/assets/invitation/mano-abierta.webp`, se hizo así:

1. Niveles: todo lo que queda en 6 o menos (el fondo de la foto está entre 2 y 5) pasa a negro puro, y el resto se estira hasta 255, para que el cuadro se funda con la página.
2. Giro de 26° en el sentido de las agujas del reloj, con el lienzo ampliado en negro: los dedos apuntan arriba a la derecha y la muñeca se pierde hacia la esquina inferior izquierda.
3. Recorte cuadrado: el borde izquierdo de la mano queda al 13 % del lado, la punta más alta al 14,5 % y el pulgar al 95 %. La página esconde el 6 % izquierdo y el 4 % inferior del cuadro, y «Pon tu mano.» con su ayuda ocupan la franja superior: el meñique pasa por debajo.
4. Reducción a 1280 × 1280 px (Lanczos), máscara de enfoque suave (radio 1,2, 60 %) y WebP de calidad 80.

La palma queda en x 0,42, y 0,715 del cuadro (`PALM` en `dist/pact-hand.js`): ahí cae la huella cuando se pulsa con el teclado.
