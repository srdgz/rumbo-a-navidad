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

## La casa del nivel 8

Ilustración inventada a partir de cómo es vuestra casa (tejado, color, ventanas y algo que la haga reconocible), sin fotos ni direcciones (D-12).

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

## Música

- Villancicos tradicionales de dominio público (por ejemplo, «Jingle Bells» o «Noche de paz») en **arreglos o grabaciones con licencia libre** (CC0 o CC BY). La melodía es libre, pero cada grabación tiene su propia licencia.
- Una pista tranquila para menús y mapa, y otra más animada para jugar.
- Si no se encuentran grabaciones libres que encajen, se generan con un sintetizador en el navegador a partir de la partitura.

## Licencias

`CREDITS.md` en la raíz lista cada recurso de terceros con su autor, enlace y licencia. Solo se usan recursos CC0, CC BY o creados para el proyecto.
