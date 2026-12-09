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

- **Casa:** `x` es su borde izquierdo, `eaveY` la altura del alero y `chimneyOffset` la posición de la chimenea desde el borde izquierdo. El tejado mide 60 px y la boca de la chimenea queda 85 px por encima del alero.
- **Nube:** `x` e `y` son su centro.
- Las estrellas, galletas, regalos extra, campanas y el resto de obstáculos se añaden al formato en la Fase 2, igual que los textos de ayuda del nivel 1 en la Fase 3.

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
