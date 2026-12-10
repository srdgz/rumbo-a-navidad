# 04 · Arte y sonido

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [01 · Diseño del juego](01-diseno-juego.md) · [02 · Niveles](02-niveles.md) · [03 · Arquitectura](03-arquitectura.md) · [05 · Fases](05-fases.md)

## Estilo visual

Estilo **«caramelo»** (D-24, desde la Fase 7): dibujos con contorno morado redondeado, colores vivos de caramelo, caras amables y una noche azul con estrellas. El aire es de juego infantil de colores vivos, pero todos los dibujos son propios. La paleta y las reglas están más abajo, en [Estilo «caramelo»](#estilo-caramelo-fase-7).

**Títulos:** «Rumbo a Navidad» en la portada y «¡Feliz Navidad!» en el final usan la fuente libre **Titan One** (SIL OFL), en rojo con borde morado, algo de relieve y una capa de nieve dibujada en código sobre cada letra, con bordes ondulados y alguna gota. El saludo «¡Hola, …!» de la portada va en amarillo. Se eligió en vez de Christmas Mallow, que inspiró el estilo, porque esa es una demo solo para uso personal y el repositorio es público. Titan One se usa también en botones, títulos de pantalla y números. El resto de textos usa la fuente libre **Fredoka** (SIL OFL). Los archivos de las fuentes y sus licencias están en `src/game/art/fonts/`.

## Estilo «caramelo» (Fase 7)

Maquetas con las que se aprobó D-24, antes de redibujar el juego. Las capturas del juego ya dibujado así están en el README.

| Portada                                               | Nivel                                             | Mapa                                            |
| ----------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| ![Portada en estilo caramelo](img/estilo/portada.jpg) | ![Nivel en estilo caramelo](img/estilo/nivel.jpg) | ![Mapa en estilo caramelo](img/estilo/mapa.jpg) |

### Paleta

| Uso                            | Color base                        | Sombra    |
| ------------------------------ | --------------------------------- | --------- |
| Contorno de todo               | `#3b2250`                         | —         |
| Cielo (de arriba a abajo)      | `#0f2257` → `#25479a` → `#5f86d6` | —         |
| Colinas                        | `#4f6cc4`                         | `#2f4fa3` |
| Nieve                          | `#ffffff`                         | `#d9defa` |
| Rojo de Santa y del trineo     | `#ff4d63`                         | `#d6334c` |
| Rosa (botón principal)         | `#ff7eb3`                         | `#e0508e` |
| Menta (abetos, puertas)        | `#5fe0c8`                         | `#2fb9a1` |
| Lila (botones secundarios)     | `#b69cff`                         | `#8a6df0` |
| Amarillo (estrellas, campanas) | `#ffd54a`                         | `#f0a92e` |
| Melocotón (paredes, chimeneas) | `#ffc9a3`                         | `#f2a57e` |
| Crema (paneles del marcador)   | `#fff6e9`                         | —         |
| Ventanas encendidas            | `#ffe27a`                         | —         |

Cada escenario cambia el tono del cielo y de las colinas dentro de la noche azul: más verde en el bosque, más turquesa en el puerto, más claro en la montaña y más gris en la tormenta.

### Reglas de dibujo

- **Contorno:** 5 px en los dibujos grandes (casas, trineo, botones) y 3–4 px en los pequeños (regalos, iconos), siempre redondeado en las esquinas.
- **Color plano con una sombra:** cada forma tiene su color base y, como mucho, una sombra más oscura abajo o a un lado. Nada de degradados complicados, salvo el cielo y el brillo de los botones.
- **Brillo:** un trazo blanco curvo arriba a la izquierda en las formas redondas (luna, campanas, nodos del mapa, botones).
- **Caras:** ojos ovalados morados con un punto blanco, mejillas rosas y boca pequeña. Santa saluda al acertar y pone cara de susto al chocar. Las nubes, el pájaro y el muñeco de nieve también tienen cara: la nube de tormenta, enfadada.
- **Casas:** cada una de un color (melocotón, menta, rosa, amarillo, lila) con tejado de otro color, nieve gruesa y ondulada en el tejado y guirnalda de luces de colores. Las chimeneas son altas y se ven bien por encima del tejado, porque son el objetivo del juego.
- **Lo que hace daño se distingue:** los obstáculos llevan colores que no usan las casas del fondo, para verlos de un vistazo.
- **Textos:** títulos, botones y números en Titan One con contorno morado. Los textos largos en Fredoka seminegrita, también con contorno morado. Dentro de las píldoras crema del marcador, el texto va en morado y sin contorno.
- **Botones:** píldoras con relieve (un borde inferior más oscuro), brillo arriba y contorno. Rosa para la acción principal, lila para las demás y menta para la opción elegida.

### La casa del nivel 8 en el estilo nuevo

Sigue siendo reconocible: adosado de ladrillo visto (en melocotón con ladrillos marcados), tejado de tejas rojas, puerta verde con corona, farolillo, felpudo rojo y guirnalda de luces. La chimenea especial mantiene el borde dorado y la estrella grande.

### Icono de la app

Un regalo rojo con lazo amarillo cae en una chimenea de ladrillo melocotón con nieve, sobre la noche azul con luna y destellos. Lo dibuja `scripts/icon-art.ts` y `npm run icons` lo convierte en los PNG de la PWA, el icono del iPad, el SVG de la pestaña y `favicon.ico` (16, 32 y 48 px). En los tamaños de pestaña se quitan la luna y los destellos y el regalo y la chimenea se ven más grandes, para que se reconozcan.

## Capas de fondo (parallax)

| Capa      | Contenido                                | Velocidad respecto al mundo |
| --------- | ---------------------------------------- | --------------------------- |
| Cielo     | Degradado, estrellas que titilan y luna  | 0                           |
| Lejana    | Montañas, siluetas de ciudad o mar       | 0,2                         |
| Media     | Casas y árboles de fondo, sin choque     | 0,5                         |
| Juego     | Casas con chimeneas, obstáculos y trineo | 1                           |
| Delantera | Nieve cayendo (partículas)               | 1,3                         |

## Personajes y animaciones

- **Santa y el trineo:** 4 renos en dos parejas, con el primero de nariz roja que brilla. Patas al galope en 4 fotogramas. Santa saluda al acertar y pone cara de susto al chocar.
- **Regalos:** 4 envoltorios distintos, girando un poco mientras caen.
- **Casas:** al acertar se encienden las ventanas y sale una estrellita por la chimenea.
- **Efectos:** destellos al recoger, nube de nieve al chocar y confeti al completar.

## De dónde salen los gráficos

| Fase     | Gráficos                                                                                                          |
| -------- | ----------------------------------------------------------------------------------------------------------------- |
| Fase 1–3 | **Formas simples** (rectángulos y círculos de colores) para probar si el juego es divertido antes de dibujar nada |
| Fase 4   | **Gráficos definitivos en SVG dibujados en código**, que Phaser convierte a imagen al cargar                      |
| Fase 7   | **Los mismos SVG redibujados en el estilo «caramelo»**, con el mismo tamaño para no cambiar las cajas de choque   |

Si el resultado en SVG no convence, el plan B son packs gratuitos con licencia CC0 (por ejemplo, los de Kenney), adaptados a la paleta.

Cómo está hecho (Fase 4):

- Cada dibujo es una función de `src/game/art/` que devuelve un SVG: personajes, regalos y cosas que recoger, obstáculos, fondos, efectos e iconos del marcador (corazones, estrellas, candado y regalo). Los que se animan (renos, Santa, pájaros, envoltorios y globos) son una tira de fotogramas.
- La escena **Boot** convierte todos los SVG en texturas al arrancar, con una barra de carga.
- Las casas se dibujan a la medida de cada una: el nivel genera sus SVG antes de empezar. Las casas con la misma forma y colores comparten textura.
- Santa tiene tres caras: normal, saludando (al acertar) y de susto (al chocar).
- Los efectos son partículas de Phaser: nieve delante y detrás del trineo, destellos al recoger y al acertar, humo en las chimeneas encendidas, nube de nieve al chocar o al fallar y confeti en los resultados y en el final.

## La casa del nivel 8

Ilustración inventada a partir de cómo es vuestra casa (tejado, color, ventanas y algo que la haga reconocible), sin fotos ni direcciones (D-12).

Es un **adosado de ladrillo visto con tejado de tejas rojas**, entre dos casas vecinas más oscuras. Tiene puerta verde con corona, farolillo encima de la puerta, felpudo rojo y una guirnalda de luces de colores bajo el tejado. La chimenea especial lleva un borde dorado y una estrella grande.

## Sonido

| Momento            | Sonido                                              |
| ------------------ | --------------------------------------------------- |
| Vuelo              | Cascabeles en bucle muy bajito, debajo de la música |
| Lanzar             | «Fiuu»                                              |
| Acierto            | Campanita y «¡Jo, jo, jo!»                          |
| ¡Perfecto!         | Campanita doble más aguda                           |
| Fallo              | «Plof» en la nieve                                  |
| Chimenea encendida | «Fssst»                                             |
| Choque             | «Bonk» y relincho de reno                           |
| Recoger            | Tintineo                                            |
| Corazón perdido    | Nota descendente suave                              |
| Nivel completado   | Fanfarria corta                                     |
| No completado      | Tres notas suaves que bajan                         |
| Estrellas          | Una campanita por estrella, cada vez más aguda      |
| Campana dorada     | Arpegio de campanas                                 |
| Botones            | Clic corto                                          |

## Música

- Villancicos tradicionales de dominio público (por ejemplo, «Jingle Bells» o «Noche de paz») en **arreglos o grabaciones con licencia libre** (CC0 o CC BY). La melodía es libre, pero cada grabación tiene su propia licencia.
- Una pista tranquila para menús y mapa, y otra más animada para jugar.
- Si no se encuentran grabaciones libres que encajen, se generan con un sintetizador en el navegador a partir de la partitura.

**Decidido (D-22):** la música y los efectos se sintetizan en el navegador con Web Audio, sin archivos de sonido.

| Dónde                                 | Qué suena                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| Portada, nombre, mapa, ajustes, final | «Noche de paz» con timbre de caja de música y acordes suaves                         |
| Niveles                               | Estribillo de «Jingle Bells» con bajo saltarín y cascabeles (en el canal de efectos) |
| Pausa                                 | La música baja de volumen y los cascabeles se paran                                  |

- Las partituras están en `src/game/audio/songs.ts` y los instrumentos en `AudioEngine.ts`.
- El sonido empieza con el primer toque o la primera tecla, porque los navegadores no dejan sonar nada antes.
- Al pasar a segundo plano el sonido se suspende, y vuelve al regresar.
- El «¡Jo, jo, jo!» es el único sonido grabado: una risa de Santa CC0 de Freesound, recortada a los tres «ho» (2,7 s). Si se entregan varios regalos seguidos, no empieza otra risa hasta que la anterior casi ha terminado, para que no se amontonen.

## Licencias

`CREDITS.md` en la raíz lista cada recurso de terceros con su autor, enlace y licencia. Solo se usan recursos CC0, CC BY o creados para el proyecto.
