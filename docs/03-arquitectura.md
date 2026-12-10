# 03 · Arquitectura

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [01 · Diseño del juego](01-diseno-juego.md) · [02 · Niveles](02-niveles.md) · [04 · Arte y sonido](04-arte-sonido.md) · [05 · Fases](05-fases.md)

## Stack

| Pieza       | Elección                                                                                            |
| ----------- | --------------------------------------------------------------------------------------------------- |
| Motor       | Phaser 4 (4.2.x), sin motor de físicas: el movimiento y los choques se calculan en `core`           |
| Lenguaje    | TypeScript estricto                                                                                 |
| Build       | Vite 8                                                                                              |
| PWA         | vite-plugin-pwa 2 (si no es compatible con Vite 8 al empezar, un service worker propio con Workbox) |
| Tests       | Vitest para la lógica y Playwright para la prueba de humo                                           |
| Calidad     | ESLint, Prettier, husky + commitlint y CI en GitHub Actions                                         |
| Publicación | Vercel, sitio estático                                                                              |
| Node        | 24, con npm                                                                                         |

Las versiones exactas se fijan en la Fase 0 con lo último estable de ese momento.

## Capas

```
src/
├── core/          Reglas del juego en TypeScript puro, sin Phaser
│   ├── gift.ts            Vuelo del regalo, acierto en chimenea, fallo y predicción
│   ├── house.ts           Tejado y chimenea de cada casa
│   ├── obstacles.ts       Movimiento y cajas de choque de obstáculos y cosas que recoger, viento y niebla
│   ├── sleigh.ts          Caja de choque del trineo y punto desde el que suelta el regalo
│   ├── geometry.ts        Rectángulos de choque
│   ├── run.ts             Estado de una partida: corazones, saco, entregas, racha y resultado
│   ├── scoring.ts         Puntos, rachas y bonificación final
│   ├── stars.ts           Estrellas de un resultado
│   ├── difficulty.ts      Ajustes de Fácil y Normal
│   ├── progress.ts        Progreso: niveles abiertos, estrellas, campanas y récords
│   ├── endless.ts         Modo infinito: elección de tramos, velocidad y recorrido
│   └── levels/
│       ├── types.ts       LevelDefinition y tipos de elementos
│       └── validate.ts    Comprobaciones de los niveles
├── levels/        Datos de los 8 niveles y de los tramos del modo infinito
├── game/          Todo lo que depende de Phaser
│   ├── art/               Dibujos en SVG generados en código y su carga como texturas
│   ├── audio/             Sintetizador Web Audio: efectos, partituras y música, y la risa grabada
│   ├── scenes/            Boot, Title, Name, Map, Level, Hud, Pause, Results, Settings, Ending, Endless
│   ├── entities/          Sleigh, Gift, House, Chimney y un archivo por obstáculo
│   ├── systems/           Parallax, entrada unificada, partículas y herramientas de desarrollo
│   └── ui/                Botones, paneles, título nevado, pantalla completa y ayuda para instalar
├── platform/      Lo que toca el navegador
│   ├── storage.ts         localStorage con versión y migraciones
│   ├── device.ts          Táctil o teclado y orientación
│   └── install.ts         Aviso de instalación de Chrome, iPad y app ya instalada
├── texts.ts       Todos los textos del juego
public/            Iconos de la app y favicon.ico, dibujados por scripts/make-icons.ts
└── main.ts        Configuración de Phaser y arranque
```

Reglas:

- `core` no importa nada de `game` ni de `platform`. Se comprueba con una regla de ESLint.
- Las escenas no calculan puntos ni estrellas: llaman a `core`.
- El estado de una partida (puntos, corazones, saco, racha) vive en una clase de `core` que la escena actualiza con eventos (`giftDelivered`, `hit`, `collected`…). Así la partida entera se puede probar sin dibujar nada.

## Escenas

```
Boot → Title ─┬─→ Name (solo la primera vez) → Map
              ├─→ Map → Level (+ Hud en paralelo) → Results → Map / Level
              ├─→ Settings
              └─→ Endless → Level en modo infinito (+ Hud) → Results → Title / Level
Level 8 completado → Ending → Map
```

- **Hud** es una escena que corre encima de Level, para que el marcador no se mueva con la cámara. Lee el estado de la partida del `registry` de Phaser, que Level actualiza. Los toques para lanzar los recoge Level directamente, porque el Hud ya no tiene botón de lanzar.
- **Pause** detiene Level y Hud y se superpone.
- **Endless** es la pantalla de entrada al modo infinito (reglas, récord y trineo). La partida la juega la misma escena Level, que en vez de un nivel fijo pide tramos nuevos a `core/endless.ts` a medida que avanza y olvida lo que ya quedó atrás. Las casas de los tramos se dibujan todas al cargar la escena.

## Bucle y física

- **Mundo que avanza:** la cámara sigue un punto que avanza a la velocidad del nivel, y el trineo se mueve con ella. Los elementos tienen posición fija en el mundo, como en el formato de [02 · Niveles](02-niveles.md).
- **Aparición por posición:** cada elemento se crea cuando está a 300 px del borde derecho y se destruye cuando queda 200 px por detrás del borde izquierdo.
- **Regalo:** al lanzarlo recibe la velocidad horizontal del trineo y cae con gravedad (1100 px/s²). `core/gift.ts` avanza el regalo paso a paso y decide si entra por la boca de una chimenea, cae en un tejado o llega al suelo. La línea de trayectoria simula el mismo regalo con las mismas funciones, así lo que se dibuja coincide siempre con lo que pasa (hay un test que lo comprueba).
- **Choques:** rectángulos reducidos al 70 % del dibujo (ver [El trineo](01-diseno-juego.md#el-trineo)), comprobados en `core/geometry.ts`. No se usan las físicas Arcade de Phaser: con objetos que no rebotan ni se empujan, calcularlo en `core` es más sencillo, determinista y fácil de probar.
- **Paso fijo:** la lógica avanza a 60 pasos por segundo, aunque la pantalla vaya a 120 Hz o baje de 60. El juego se comporta igual en todos los dispositivos.

## Escalado y dispositivos

- Tamaño lógico 1280 × 720 con `Scale.FIT` y centrado.
- En vertical se muestra «Gira la tablet» y el juego se pausa.
- **Pantalla completa** con el botón de Phaser donde el navegador lo permita. Instalado como PWA ya abre sin barras.
- **El sonido arranca con el primer toque** (los navegadores lo exigen). Phaser lo gestiona.
- Rendimiento: un único atlas de texturas por escenario, partículas limitadas y objetivo de 60 fps en una tablet de gama media.

### Android y iPad

|                   | Android (Chrome)                                      | iPad (Safari)                                                        |
| ----------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| Instalar          | Aviso del navegador, que el juego lanza desde Ajustes | Instrucciones en pantalla: Compartir → «Añadir a pantalla de inicio» |
| Orientación       | `orientation: landscape` en el manifiesto             | No se puede fijar: aviso «Gira la tablet»                            |
| Pantalla completa | API de pantalla completa o app instalada              | App instalada. En Safari sin instalar, lo que permita la API         |
| Guardado          | `navigator.storage.persist()`                         | Instalado para que Safari no borre los datos a los 7 días            |

En las dos se evitan los gestos del navegador que molestan al jugar: zoom con doble toque, selección de texto con pulsación larga, menú contextual y rebote al arrastrar (`touch-action: none`, `user-select: none` y `-webkit-touch-callout: none` sobre el lienzo). También se respetan las zonas seguras de la pantalla (`env(safe-area-inset-*)`) para que ningún botón quede debajo de las esquinas o de la barra de inicio.

## Guardado

Una clave en `localStorage`:

```ts
type SaveData = {
  version: 1;
  playerName: string | null;
  difficulty: "facil" | "normal";
  levels: Record<number, { stars: 0 | 1 | 2 | 3; bestScore: number; bell: boolean }>;
  endlessBest: number;
  goldenSleigh: boolean;
  audio: { music: number; sfx: number };
};
```

- Si la clave falta o está dañada, se empieza de cero sin romper el juego.
- Al cambiar la estructura, `storage.ts` migra de la versión anterior.

## Tests

| Qué                                                        | Cómo                                                                                                                                                                 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trayectoria, acierto, puntos, rachas, estrellas y progreso | Vitest, casos concretos                                                                                                                                              |
| Partida completa simulada                                  | Vitest: secuencia de eventos → resultado y estrellas                                                                                                                 |
| Niveles                                                    | Vitest con las comprobaciones de [02 · Niveles](02-niveles.md#validación-automática)                                                                                 |
| Guardado                                                   | Vitest con un `localStorage` falso: datos dañados, migración                                                                                                         |
| Arranque                                                   | Playwright: la portada carga, se entra al nivel 1 y no hay errores en consola. Se ejecuta en Chromium con una tablet Android emulada y en WebKit con un iPad emulado |

La emulación de WebKit se parece a Safari, pero no es un iPad real. Si hay un iPad a mano en la familia, se prueba en él antes de la Fase 6.

En modo desarrollo hay atajos de teclado: abrir todos los niveles, saltar al final de un nivel y mostrar las cajas de choque.

## Publicación

- Vercel con el preset de Vite, rama `main` a producción y vistas previas en cada PR.
- `vercel.json` pone caché de un año a `/assets` (llevan hash) y obliga a revalidar `index.html`, `sw.js` y el manifiesto.
- El service worker (Workbox, modo `prompt`) guarda en caché todo el juego: código, fuente e iconos. Unos 1,6 MB. Una versión nueva se descarga en segundo plano y espera hasta que se cierra el juego: se usa en la siguiente apertura, nunca a mitad de partida.
