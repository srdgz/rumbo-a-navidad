# 04 · Arte y sonido

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [01 · Diseño del juego](01-diseno-juego.md) · [02 · Niveles](02-niveles.md) · [03 · Arquitectura](03-arquitectura.md) · [05 · Fases](05-fases.md)

## Estilo visual

Ilustración **plana, redondeada y cálida**, como un cuento: formas simples, sin contornos negros gruesos y con luces que brillan sobre el cielo de noche.

| Uso                       | Color                 |
| ------------------------- | --------------------- |
| Cielo (de arriba a abajo) | `#0b1d3a` → `#1f3b73` |
| Nieve y luna              | `#f4f7fb`             |
| Rojo de Santa y regalos   | `#d63a3a`             |
| Verde de abetos y lazos   | `#2f8f5b`             |
| Luces y estrellas         | `#ffd166`             |
| Ventanas encendidas       | `#ffb347`             |
| Chimeneas                 | `#9c5a3c`             |
| Humo                      | `#9aa3ad`             |

Cada escenario cambia el tono del cielo y del fondo, pero mantiene esta paleta.

**Títulos:** «Rumbo a Navidad» en la portada y «¡Feliz Navidad!» en el final usan la fuente libre **Titan One** (SIL OFL), en rojo con borde granate y una capa de nieve dibujada en código sobre cada letra, con bordes ondulados y alguna gota. El saludo «¡Hola, …!» de la portada va en amarillo. Se eligió en vez de Christmas Mallow, que inspiró el estilo, porque esa es una demo solo para uso personal y el repositorio es público. El archivo de la fuente y su licencia están en `src/game/art/fonts/`. El resto de textos sigue con la letra del sistema.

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

| Fase     | Gráficos                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| Fase 1–3 | **Formas simples** (rectángulos y círculos de colores) para probar si el juego es divertido antes de dibujar nada     |
| Fase 4   | **Gráficos definitivos en SVG dibujados en código** con este estilo y paleta, que Phaser convierte a imagen al cargar |

Si el resultado en SVG no convence, el plan B son packs gratuitos con licencia CC0 (por ejemplo, los de Kenney), adaptados a la paleta.

Cómo está hecho (Fase 4):

- Cada dibujo es una función de `src/game/art/` que devuelve un SVG: personajes, regalos y cosas que recoger, obstáculos, fondos y efectos. Los que se animan (renos, Santa, pájaros, envoltorios y globos) son una tira de fotogramas.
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
- El «¡Jo, jo, jo!» es una voz grave sintetizada: cada sílaba empieza con un soplo de ruido (la «j») y sigue con la vocal «o», hecha con las resonancias de una voz real (unos 450, 850 y 2400 Hz). El tono baja de una sílaba a la siguiente, como una risa.

## Licencias

`CREDITS.md` en la raíz lista cada recurso de terceros con su autor, enlace y licencia. Solo se usan recursos CC0, CC BY o creados para el proyecto.
