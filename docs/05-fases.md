# 05 · Fases

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [01 · Diseño del juego](01-diseno-juego.md) · [02 · Niveles](02-niveles.md) · [03 · Arquitectura](03-arquitectura.md) · [04 · Arte y sonido](04-arte-sonido.md)

Cada fase se hace en su propia rama y termina con los tests en verde y el juego probado en el navegador. Se integra en `main` cuando la apruebas. **Las fases 1, 2, 4 y 7 terminan con una partida de prueba de la jugadora**, apuntada en `docs/pruebas.md`.

Objetivo: **fases 0 a 4 listas el 20/12**, para tener margen antes de Nochebuena. Las fases 5 y 6 pueden llegar después de Navidad sin problema.

## Fase 0 · Proyecto base (`main`)

- Vite + TypeScript estricto + Phaser 4, con escena de prueba que dibuja el cielo y un rectángulo-trineo.
- ESLint (incluida la regla que impide que `core` importe Phaser), Prettier, Vitest, Playwright, husky + commitlint y CI en GitHub Actions.
- Escalado 1280 × 720 y aviso de tablet en vertical.
- Repositorio en GitHub y proyecto en Vercel.
- **Criterio de hecho:** la escena de prueba se ve en Vercel en el ordenador y en la tablet Android, y la prueba de humo pasa en Chromium y en WebKit con un iPad emulado.

## Fase 1 · Núcleo jugable (`feat/core-gameplay`)

- Trineo con control de teclado y táctil relativo.
- Mundo que avanza, spawner por posición, casas y chimeneas normales.
- Regalo con física, línea de trayectoria, acierto, ¡Perfecto! y fallo.
- Nubes quietas como obstáculo, choques, corazones y parpadeo.
- Marcador (Hud), meta y una pantalla de resultados sencilla.
- `core` completo para gift, chimney, scoring y stars, con tests.
- Nivel 1 con formas simples.
- **Criterio de hecho:**
  - El nivel 1 se juega de principio a fin en el ordenador y en la tablet.
  - Lo que dibuja la línea de trayectoria coincide con donde cae el regalo.
  - **Partida de prueba:** ¿se entiende sin explicarlo? ¿Quiere jugar otra vez?

## Fase 2 · Niveles y obstáculos (`feat/levels`)

- Todos los obstáculos: pájaros, edificios y antenas, chimeneas encendidas, globos, faro, muñecos de nieve, tormenta, viento, niebla y aviones con aviso.
- Cosas que recoger: estrellas, galletas, regalos extra y campanas.
- Los 8 niveles en datos, con formas simples y un color de cielo distinto por escenario.
- Validación de niveles en Vitest.
- Atajos de desarrollo (abrir niveles, saltar al final y ver cajas de choque), ver [02 · Niveles](02-niveles.md#atajos-de-desarrollo).
- **Criterio de hecho:**
  - Los 8 niveles pasan la validación y se pueden completar en Normal.
  - **Partida de prueba** de los 8 niveles y ajuste de cifras según [02 · Niveles](02-niveles.md#partidas-de-prueba).

## Fase 3 · Menús y progreso (`feat/menus`)

- Portada, nombre, mapa de niveles, pausa, resultados con estrellas animadas, ajustes y final.
- Dificultad Fácil / Normal.
- Guardado en `localStorage` con versión, con sus tests.
- Ayudas del nivel 1.
- Pausa automática al cambiar de pestaña o de app.
- **Criterio de hecho:** se juega de la portada al final sin tocar nada de desarrollo, y al cerrar y volver a abrir se conserva todo.

## Fase 4 · Arte y sonido (`feat/art-audio`)

- Gráficos definitivos en SVG: trineo, renos, Santa, regalos, casas, chimeneas, obstáculos, objetos y 8 escenarios con parallax.
- Animaciones y partículas (nieve, destellos y confeti).
- Efectos de sonido y música con su `CREDITS.md`.
- Ilustración de vuestra casa para el nivel 8.
- **Criterio de hecho:**
  - 60 fps estables en la tablet.
  - **Partida de prueba** con la versión «bonita».

## Fase 5 · Modo infinito y extras (`feat/endless`)

- Modo infinito con tramos, aumento de velocidad y récord.
- Trineo dorado con las 8 campanas.
- **Criterio de hecho:** una partida infinita de 5 minutos no tiene tramos imposibles ni baja de 60 fps.

## Fase 6 · PWA y publicación final (`feat/pwa`)

- Manifiesto, iconos, service worker y juego sin conexión.
- Pantalla completa, botón «Instalar juego» en Android e instrucciones de instalación en iPad.
- README en español con capturas, cómo jugar y cómo instalarlo. Licencia MIT y `CREDITS.md`.
- **Criterio de hecho:**
  - Se instala en la tablet Android y se juega en modo avión.
  - En WebKit con iPad emulado se ven las instrucciones de instalación y el aviso de girar la pantalla. Si hay un iPad real disponible, se prueba también en él.
  - Chrome marca la PWA como instalable. Lighthouse ya no tiene categoría PWA, así que la prueba E2E lo pregunta a Chrome directamente (`Page.getInstallabilityErrors`) y además recarga el juego sin conexión.

## Fase 7 · Estilo caramelo (`feat/candy-style`)

Redibujar el juego con el estilo de D-24 y la guía de [04 · Arte y sonido](04-arte-sonido.md#estilo-caramelo-fase-7). Se hace por partes y cada parte se revisa en capturas antes de pasar a la siguiente:

1. **Base e interfaz:** paleta y contorno, botones, paneles, iconos, marcador y letras. Portada, nombre, mapa, ajustes, pausa, resultados, modo infinito y final.
2. **Personajes:** Santa con sus tres caras, trineo rojo y dorado, saco y renos con el galope de 4 fotogramas.
3. **Regalos y objetos:** los 4 envoltorios, estrella, galleta, caja de regalo, campana y efectos (destellos, humo, nieve y confeti).
4. **Obstáculos:** pájaro, globo, avión, muñeco y bola de nieve, nube, tormenta y rayo, viento y niebla.
5. **Casas y chimeneas**, incluida la casa del nivel 8.
6. **Fondos** de los 8 escenarios: cielo, capas lejana y media, suelo y luna.
7. **Capturas** nuevas del README.

- **Criterio de hecho:**
  - Todas las pantallas y los 8 escenarios revisados en capturas de ordenador y de tablet.
  - Las cajas de choque no cambian: los tests siguen en verde y la vista de cajas (tecla H) encaja con los dibujos nuevos.
  - Se distingue de un vistazo lo que hace daño, lo que se recoge y la chimenea objetivo.
  - El coste por fotograma no sube respecto a ahora.
  - **Partida de prueba** con el estilo nuevo.
