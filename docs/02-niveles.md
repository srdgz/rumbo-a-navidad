# 02 · Niveles

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [01 · Diseño del juego](01-diseno-juego.md) · [03 · Arquitectura](03-arquitectura.md) · [04 · Arte y sonido](04-arte-sonido.md) · [05 · Fases](05-fases.md)

## Curva de dificultad

Cada nivel introduce **una sola cosa nueva** y repite las anteriores. La velocidad y la densidad suben poco a poco. Las cifras son un punto de partida: se ajustan después de cada partida de prueba.

| #   | Nombre              | Escenario                | Novedad                                                       | Chimeneas (encendidas) | Mínimo | Duración | Velocidad |
| --- | ------------------- | ------------------------ | ------------------------------------------------------------- | ---------------------- | ------ | -------- | --------- |
| 1   | Primer vuelo        | Pueblo nevado            | Volar y lanzar. Nubes quietas                                 | 6 (0)                  | 3      | 60 s     | 1,0       |
| 2   | El bosque de abetos | Bosque con cabañas       | Pájaros                                                       | 8 (0)                  | 5      | 70 s     | 1,05      |
| 3   | Luces de la ciudad  | Ciudad iluminada         | Edificios altos y antenas. Sin línea de trayectoria en Normal | 9 (0)                  | 6      | 80 s     | 1,1       |
| 4   | Chimeneas con humo  | Barrio de casas antiguas | Chimeneas encendidas                                          | 10 (3)                 | 7      | 85 s     | 1,1       |
| 5   | El puerto           | Costa con faro           | Globos y faro                                                 | 10 (3)                 | 7      | 90 s     | 1,15      |
| 6   | Las montañas        | Pueblo de montaña        | Muñecos de nieve que lanzan bolas y nubes de tormenta         | 11 (3)                 | 8      | 95 s     | 1,2       |
| 7   | Tormenta de nieve   | Llanura con granjas      | Viento y niebla. Aviones                                      | 12 (4)                 | 9      | 100 s    | 1,25      |
| 8   | ¡A casa!            | Vuestro barrio           | Mezcla de todo y la chimenea especial al final                | 12 (4) + especial      | 9      | 110 s    | 1,25      |

- **Velocidad** es un multiplicador de la velocidad base (220 px/s a 1280 px de ancho). En Fácil se aplica −15 %.
- **Mínimo** son los regalos que hay que entregar para completar el nivel.
- **Saco** = chimeneas normales + regalos de sobra según la dificultad (D-07).
- Los regalos extra que se recogen por el camino no cambian el mínimo.

## Cosas que recoger por nivel

- Estrellas repartidas en todos los niveles, sobre todo en rutas arriesgadas.
- Galletas desde el nivel 3, una o dos por nivel, después de los tramos difíciles.
- Regalos extra desde el nivel 4.
- Una campana dorada por nivel (D-09):

| Nivel | Dónde está la campana                  |
| ----- | -------------------------------------- |
| 1     | Muy arriba, sobre la luna              |
| 2     | Entre las copas de dos abetos          |
| 3     | Pegada a la antena más alta            |
| 4     | Justo encima de una chimenea encendida |
| 5     | En el haz de luz del faro              |
| 6     | Detrás de una nube de tormenta         |
| 7     | Dentro de un banco de niebla           |
| 8     | Entre dos aviones                      |

## Modo infinito

- Se desbloquea al completar el nivel 8 (D-10).
- El recorrido se construye uniendo **tramos** de unos 8 segundos, sacados de un catálogo escrito a mano y clasificados por dificultad (1 a 5).
- Cada 30 segundos sube un 5 % la velocidad y se permite un tramo más difícil.
- Hay regalos ilimitados, pero cada fallo corta la racha. La partida termina al perder los 3 corazones.
- Se guarda el récord. El trineo dorado (D-09) se puede elegir aquí si se tienen las 8 campanas.

Cómo está hecho (Fase 5):

- Cada tramo mide 1700 px (unos 7,7 s a la velocidad de partida) y tiene **una casa al principio** y sus obstáculos en el hueco que queda hasta la casa del tramo siguiente. El catálogo está en `src/levels/endless.ts`:

| Dificultad | Tramos                           | Qué tienen                                       |
| ---------- | -------------------------------- | ------------------------------------------------ |
| 1          | Nube, Estrellas altas, Galleta   | Nubes quietas, estrellas y galletas              |
| 2          | Pájaros, Edificio, Humo, Bandada | Pájaros, edificios y chimeneas encendidas        |
| 3          | Globos, Antena, Muñeco, Tormenta | Globos, antenas, muñecos de nieve y tormentas    |
| 4          | Avión, Viento, Tormenta y muñeco | Aviones con aviso, viento y dos obstáculos       |
| 5          | Dos aviones, Niebla, Ventisca    | Parejas de aviones, niebla y viento con tormenta |

- **Velocidad:** empieza en 1,0 y sube un 5 % cada 30 s, hasta 1,6 (a los 5 minutos). Al subir aparece «¡Más rápido!». En Fácil todo va un 15 % más despacio, como en los niveles.
- **Tramos:** al principio solo salen los de dificultad 1. Cada 30 s se permite uno más difícil, así que a los 2 minutos ya puede salir cualquiera. Los tramos de la dificultad más alta permitida salen más a menudo, y nunca se repite el mismo tramo dos veces seguidas.
- **Corazones:** los de la dificultad elegida (3 en Normal y 5 en Fácil). Las galletas los recuperan. No hay regalos extra ni campanas, porque los regalos no se acaban.
- **Línea de puntos:** como en los niveles 3 a 8, solo en Fácil.
- **Escenario:** cada partida elige al azar uno de los 7 escenarios de los niveles (todos menos «Vuestro barrio»).
- **Sin tramos imposibles:** un test comprueba cada tramo detrás de cualquier otro a la velocidad máxima, y tres partidas completas de 5 minutos a la velocidad de partida y a la máxima, con las mismas reglas que los 8 niveles (siempre hay hueco para pasar y todas las chimeneas se pueden acertar).

## Formato de un nivel

Cada nivel es un archivo en `src/levels/` que exporta un objeto tipado. Las posiciones van en **píxeles de mundo** desde el inicio del nivel, y las alturas en píxeles desde arriba sobre los 720 de la pantalla lógica. El nivel termina cuando el trineo llega a `length`.

```ts
export const level1: LevelDefinition = {
  id: 1,
  name: "Primer vuelo",
  theme: "pueblo",
  speed: 1,
  minDelivered: 3,
  trajectoryHint: true,
  length: 13200,
  elements: [
    { kind: "house", x: 1500, width: 220, eaveY: 580, chimney: "normal", chimneyOffset: 160 },
    { kind: "cloud", x: 2500, y: 200 },
  ],
};
```

Los niveles se escriben con las funciones de `src/levels/build.ts` (`house`, `houseRow`, `cloud`, `bird`, `tower`, `starArc`…), que además ordenan los elementos por `x`. Los obstáculos de un hueco entre casas se colocan con `gapCenter(casas, i)`, el centro del hueco que hay después de la casa `i`.

| Elemento                            | Campos                                             | Notas                                                                                                          |
| ----------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `house`                             | `x`, `width`, `eaveY`, `chimney`, `chimneyOffset`  | `x` es el borde izquierdo. Tejado de 60 px y boca de la chimenea 85 px por encima del alero                    |
| `cloud`, `storm`                    | `x`, `y`                                           | Centro. La tormenta es más grande y tiene relámpagos                                                           |
| `bird`                              | `x`, `y`, `pattern` (`line`/`wave`), `count` (1-3) | Vuelan hacia la izquierda a 110 px/s desde que aparecen                                                        |
| `tower`                             | `x`, `width`, `top`, `style`                       | `building`, `antenna` o `lighthouse`. Va del suelo a `top` y los regalos chocan con ella                       |
| `balloon`                           | `x`, `y`                                           | Sube a 45 px/s desde `y`                                                                                       |
| `snowman`                           | `x`, `interval`, `power`                           | En el suelo. Lanza una bola cada `interval` segundos, sincronizada para que esté en el aire al pasar el trineo |
| `plane`                             | `x`, `y`                                           | El aviso «!» sale cuando `x` entra por la derecha; 1,5 s después cruza a 420 px/s                              |
| `wind`                              | `x`, `length`, `push`, `gust`                      | `push` empuja el trineo en vertical (px/s) y `gust` acelera los regalos en horizontal (px/s²)                  |
| `fog`                               | `x`, `length`                                      | Tapa la parte derecha de la pantalla mientras dura                                                             |
| `star`, `cookie`, `giftbox`, `bell` | `x`, `y`                                           | Centro. Se recogen tocándolas con el trineo                                                                    |

- **Chimeneas:** `normal`, `lit` (encendida) o `special` (la de casa, solo al final del nivel 8, +500 puntos). Para las estrellas y para el total de «Regalos entregados» cuentan las normales y la especial.
- Las ayudas del nivel 1 (cámara lenta y «¡Ahora!» en la primera chimenea) están en [01 · Diseño](01-diseno-juego.md#ayudas-para-aprender).

### Atajos de desarrollo

Con `npm run dev`, o con `?dev` en la dirección, se ven las teclas abajo a la izquierda:

| Tecla | Qué hace                                                                                           |
| ----- | -------------------------------------------------------------------------------------------------- |
| 1-8   | Empieza ese nivel                                                                                  |
| F     | Salta casi a la meta                                                                               |
| H     | Muestra las cajas de choque (trineo, obstáculos, edificios, cosas que recoger y bocas de chimenea) |

En el mapa, la tecla **A** abre o cierra todos los niveles sin tocar el progreso guardado.

Con `?nivel=N` en la dirección se empieza directamente en el nivel N, también en la tablet, sin pasar por la portada. Solo funciona al abrir la página: después se sigue por los menús y el resultado se guarda como en una partida normal.

## Validación automática

Un test recorre todos los niveles y comprueba:

- Los elementos están ordenados por `x` y caben dentro de `length` y de la pantalla.
- Hay suficientes chimeneas normales para el mínimo, y el saco de Normal da para alcanzarlo.
- Hay exactamente una campana por nivel.
- **Siempre hay un hueco:** en cada punto del recorrido existe una franja vertical libre de al menos 1,6 veces la altura del trineo. Así ningún nivel es imposible.
- Cada chimenea normal se puede alcanzar con un lanzamiento desde alguna altura que no choque con nada.
- La duración real (`length` / velocidad) está a ±10 s de la duración prevista.

## Partidas de prueba

Después de cada fase con niveles nuevos, la jugadora prueba y se apunta en `docs/pruebas.md`:

- Nivel, dificultad, intentos hasta completarlo y estrellas.
- Dónde se ha frustrado o aburrido.
- Qué le ha gustado más.

Si un nivel necesita más de 5 intentos en Normal, se suaviza. Si saca 3 estrellas a la primera, se endurece.
