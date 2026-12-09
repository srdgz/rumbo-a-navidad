# Rumbo a Navidad

Juego web de Navidad: Santa Claus despega con su trineo desde un tejado, esquiva lo que se encuentra en el cielo y lanza los regalos para que caigan dentro de las chimeneas.

Se juega en el navegador, en el ordenador o en una tablet, y se instala como una app que funciona sin conexión.

![Portada con el título nevado](docs/img/portada.jpg)

| ![Nivel del bosque](docs/img/nivel.jpg)     | ![Nivel de la ciudad](docs/img/ciudad.jpg)                     |
| ------------------------------------------- | -------------------------------------------------------------- |
| ![Mapa de los 8 niveles](docs/img/mapa.jpg) | ![Modo infinito con trineo dorado](docs/img/modo-infinito.jpg) |

Tiene 8 niveles en un mapa, dificultad Fácil o Normal, campanas escondidas, modo infinito con récord y un trineo dorado para quien encuentre las 8 campanas. El progreso se guarda en el propio dispositivo.

## Cómo se juega

| Acción        | Ordenador           | Tablet            |
| ------------- | ------------------- | ----------------- |
| Subir y bajar | Flechas ↑ ↓ o W / S | Arrastrar el dedo |
| Lanzar regalo | Espacio o Intro     | Tocar la pantalla |
| Pausa         | P o Esc             | Botón de pausa    |

En tablet se juega en horizontal.

## Instalarlo en la tablet

Una vez instalado se abre a pantalla completa, sin barras del navegador, y se juega sin internet.

- **Android (Chrome):** abre el juego, entra en **Ajustes** y toca **Instalar juego**. También vale el menú ⋮ de Chrome → «Instalar aplicación».
- **iPad (Safari):** toca **Compartir** (el cuadrado con la flecha) → **Añadir a pantalla de inicio** → **Añadir**. El propio juego lo explica desde la portada y desde Ajustes. En el iPad conviene instalarlo: Safari borra los datos de las webs que no se abren en 7 días, pero no los de las apps de la pantalla de inicio.

Las actualizaciones se descargan solas y se estrenan la siguiente vez que se abre el juego, nunca a mitad de partida.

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
| `npm run icons`                                         | Vuelve a dibujar los iconos de la app en `public/icons`                   |
| `npm run lint` · `npm run typecheck` · `npm run format` | Calidad del código                                                        |

Para empezar en un nivel concreto, añade `?nivel=N` a la dirección. En desarrollo hay atajos de teclado para cambiar de nivel, saltar a la meta y ver las cajas de choque: están en [02 · Niveles](docs/02-niveles.md#atajos-de-desarrollo).

## Tecnología

- [Phaser 4](https://phaser.io) con TypeScript y Vite.
- Las reglas del juego viven en `src/core`, en TypeScript sin Phaser, y tienen tests.
- Sin servidor: el progreso se guarda en el propio dispositivo.
- PWA con [vite-plugin-pwa](https://vite-pwa-org.netlify.app): manifiesto y service worker que guarda todo el juego para jugar sin conexión.
- Publicado en Vercel como sitio estático.

La especificación completa está en [`docs/`](docs/00-decisiones.md).

## Licencia

Código bajo licencia [MIT](LICENSE). Recursos de terceros en [CREDITS.md](CREDITS.md).
