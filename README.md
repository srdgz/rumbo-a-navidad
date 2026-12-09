# Rumbo a Navidad

Juego web de Navidad: Santa Claus despega con su trineo desde un tejado, esquiva lo que se encuentra en el cielo y lanza los regalos para que caigan dentro de las chimeneas.

Se juega en el navegador, en el ordenador o en una tablet, y se podrá instalar como app.

> En desarrollo. Ya se juega de la portada al final, con mapa de niveles, dificultad Fácil o Normal y progreso guardado en el dispositivo, aún con gráficos provisionales (Fase 3). Para empezar en un nivel concreto, añade `?nivel=N` a la dirección.

## Cómo se juega

| Acción        | Ordenador           | Tablet                                   |
| ------------- | ------------------- | ---------------------------------------- |
| Subir y bajar | Flechas ↑ ↓ o W / S | Arrastrar el dedo en la mitad izquierda  |
| Lanzar regalo | Espacio o Intro     | Botón rojo a la derecha (solo en táctil) |
| Pausa         | P o Esc             | Botón de pausa                           |

En tablet se juega en horizontal.

## Desarrollo

Necesita Node 24.

```bash
npm install
npm run dev
```

| Comando                                                 | Qué hace                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                                           | Servidor de desarrollo en http://localhost:5180                           |
| `npm run build`                                         | Versión de producción en `dist/`                                          |
| `npm run preview`                                       | Sirve la versión de producción en http://localhost:4180                   |
| `npm test`                                              | Tests de la lógica del juego (Vitest)                                     |
| `npm run e2e:install`                                   | Descarga Chromium y WebKit para las pruebas de navegador                  |
| `npm run e2e`                                           | Prueba de humo en escritorio, tablet Android e iPad emulados (Playwright) |
| `npm run lint` · `npm run typecheck` · `npm run format` | Calidad del código                                                        |

En desarrollo hay atajos de teclado para cambiar de nivel, saltar a la meta y ver las cajas de choque: están en [02 · Niveles](docs/02-niveles.md#atajos-de-desarrollo).

## Tecnología

- [Phaser 4](https://phaser.io) con TypeScript y Vite.
- Las reglas del juego viven en `src/core`, en TypeScript sin Phaser, y tienen tests.
- Sin servidor: el progreso se guarda en el propio dispositivo.

La especificación completa está en [`docs/`](docs/00-decisiones.md).

## Licencia

Código bajo licencia [MIT](LICENSE). Recursos de terceros en [CREDITS.md](CREDITS.md).
