# 00 · Decisiones

**Rumbo a Navidad** es un juego web de Navidad para una jugadora de 9 años. Santa Claus despega desde un tejado con su trineo. Tiene que esquivar lo que se encuentra en el cielo y lanzar regalos para que caigan dentro de las chimeneas. El juego se podrá jugar en el ordenador y en la tablet.

Este documento recoge las decisiones de producto y técnicas. Todas quedaron aprobadas el 09/12/2026, salvo D-11, que se descartó.

Documentos relacionados: [01 · Diseño del juego](01-diseno-juego.md) · [02 · Niveles](02-niveles.md) · [03 · Arquitectura](03-arquitectura.md) · [04 · Arte y sonido](04-arte-sonido.md) · [05 · Fases](05-fases.md)

## Ya decidido

| Tema            | Decisión                                                                             |
| --------------- | ------------------------------------------------------------------------------------ |
| Jugadora        | Niña de 9 años, con familia que también quiere jugar                                 |
| Dispositivos    | Ordenador (teclado) y tablet (táctil)                                                |
| Plataforma      | Juego web, sin descargas de tiendas de apps                                          |
| Estructura      | Aventura de 8 niveles con mapa, más un modo infinito que se desbloquea al terminarla |
| Plazo           | Jugable antes de Nochebuena (24/12/2026)                                             |
| Tablets         | Android, que es la de casa, y también iPad (respondido el 09/12/2026)                |
| Repositorio     | Público en GitHub, sin añadirlo al portfolio (respondido el 09/12/2026)              |
| Dibujos propios | No se incluyen (respondido el 09/12/2026)                                            |

## Producto

### D-01 · Nombre: «Rumbo a Navidad» — Aprobada (09/12/2026)

El nombre de trabajo «Operación Chimenea» se descartó por no estar lo bastante relacionado con Santa Claus o la Navidad. El nombre elegido encaja con el viaje de nivel en nivel que termina en casa la noche de Nochebuena. Una búsqueda el 09/12/2026 no encontró ningún juego conocido con ese nombre.

- Carpeta y repositorio: `rumbo-a-navidad`.
- Título de la web y de la PWA: «Rumbo a Navidad». Cabe entero bajo el icono de la tablet.

### D-02 · Solo en español — Aprobada (09/12/2026)

Todos los textos en español. Se guardan en un único archivo para poder traducirlos más adelante si hace falta, pero no se monta un sistema de idiomas.

### D-03 · Vista lateral con desplazamiento automático — Aprobada (09/12/2026)

El mundo avanza solo de derecha a izquierda y el trineo se queda en la cuarta parte izquierda de la pantalla. La jugadora solo controla la **altura** del trineo y **cuándo** lanza cada regalo. Así el control es sencillo y todo el reto está en esquivar y apuntar.

### D-04 · Física real del regalo con ayuda visual — Aprobada (09/12/2026)

El regalo conserva la velocidad del trineo al soltarse, así que hay que lanzarlo **antes** de llegar a la chimenea. Es el reto central del juego. Para aprenderlo:

- En los niveles 1 y 2 se ve siempre una **línea de puntos** con la trayectoria y el punto donde caerá.
- Desde el nivel 3 la línea desaparece en dificultad Normal.
- En dificultad Fácil la línea se ve siempre.

### D-05 · Corazones en vez de «game over» inmediato — Aprobada (09/12/2026)

Hay 3 corazones por nivel (5 en Fácil). Cada choque quita uno y el trineo parpadea un segundo y medio sin poder recibir otro golpe. Sin corazones, el nivel se reinicia con un mensaje amable: «¡Los renos necesitan descansar!».

### D-06 · Estrellas con criterios claros — Aprobada (09/12/2026)

Cada nivel da hasta 3 estrellas, con reglas que se entienden sin explicar puntos:

- ⭐ Completar el nivel (entregar los regalos mínimos).
- ⭐⭐ Entregar un regalo en **todas** las chimeneas normales del nivel.
- ⭐⭐⭐ Hacerlo **sin perder ningún corazón**.

Los puntos existen aparte, para presumir del récord en cada nivel y en el modo infinito.

### D-07 · Dos dificultades con progreso compartido — Aprobada (09/12/2026)

Fácil y Normal se eligen en Ajustes y se pueden cambiar cuando se quiera. El progreso (niveles abiertos, estrellas y campanas) es el mismo en las dos. Es un juego familiar, no una competición, y así nadie pierde lo que ha conseguido al cambiar.

|                             | Fácil   | Normal             |
| --------------------------- | ------- | ------------------ |
| Corazones                   | 5       | 3                  |
| Velocidad                   | −15 %   | La del nivel       |
| Línea de trayectoria        | Siempre | Solo niveles 1 y 2 |
| Regalos de sobra en el saco | +4      | +2                 |

### D-08 · Nombre de la jugadora en el dispositivo — Aprobada (09/12/2026)

La primera vez, el juego pregunta «¿Cómo te llamas?» y usa ese nombre en los mensajes («¡Bien hecho, …!»). El nombre se guarda **solo en el dispositivo**: no aparece en el código ni en el repositorio, aunque el repositorio sea público.

### D-09 · Campanas doradas escondidas — Aprobada (09/12/2026)

Cada nivel esconde una campana dorada en un sitio difícil (muy arriba, entre dos obstáculos…). No hace falta para avanzar, pero se ve en el mapa de niveles. Recoger las 8 desbloquea un trineo dorado para el modo infinito. Da motivos para repetir niveles.

### D-10 · Modo infinito — Aprobada (09/12/2026)

Se desbloquea al completar el nivel 8. El escenario se genera con tramos al azar, la velocidad sube poco a poco y gana quien más puntos consiga. El récord se guarda en el dispositivo.

### D-11 · Personalización con sus dibujos — Descartada

No se incluirán dibujos suyos (09/12/2026). Todo el arte sigue [04 · Arte y sonido](04-arte-sonido.md). La personalización se queda en su nombre (D-08) y en la casa del nivel 8 (D-12).

### D-12 · El último nivel es «vuestra casa» — Aprobada (09/12/2026)

El nivel 8 termina en una casa dibujada a partir de cómo es la vuestra, con una chimenea especial. Será una **ilustración inventada que se le parezca**, nunca una foto real ni una dirección, porque el repositorio es público.

## Técnica

### D-13 · Phaser 4 + TypeScript + Vite — Aprobada (09/12/2026)

- **Phaser 4** (versión estable actual: 4.2.1) es el motor 2D más usado para juegos web. Trae escenas, físicas, colisiones, animaciones, sonido, entrada táctil y de teclado, y escalado a cualquier pantalla.
- **TypeScript estricto** y **Vite**, el mismo tipo de proyecto que el portfolio.
- No se usa React: los menús se hacen en Phaser para que todo el juego tenga un único estilo y un único bucle de dibujo.

### D-14 · Lógica del juego separada del motor — Aprobada (09/12/2026)

Las reglas (trayectoria del regalo, acierto en chimenea, puntos, estrellas, validación de niveles y progreso) viven en TypeScript puro, sin Phaser, y tienen tests. Phaser solo dibuja, mueve y detecta choques. Ver [03 · Arquitectura](03-arquitectura.md).

### D-15 · Niveles definidos como datos — Aprobada (09/12/2026)

Cada nivel es un objeto TypeScript tipado con su escenario, velocidad, regalos y una lista de elementos con su posición. Añadir o ajustar un nivel no requiere tocar el código del juego. Un test valida que cada nivel se puede completar (ver [02 · Niveles](02-niveles.md)).

### D-16 · Resolución lógica 1280 × 720 en horizontal — Aprobada (09/12/2026)

El juego se diseña a 1280 × 720 y se escala para encajar en cualquier pantalla, con bandas si la proporción no coincide. Si la tablet está en vertical, aparece un aviso «Gira la tablet».

- **Android:** instalado como app, abre directamente en horizontal.
- **iPad:** iPadOS no permite fijar la orientación desde una web, así que en vertical se muestra el aviso.

### D-17 · Progreso en el dispositivo, sin servidor — Aprobada (09/12/2026)

Todo se guarda en `localStorage`, en una única clave con versión. Sin cuentas, sin base de datos y sin datos personales fuera del dispositivo.

- **En iPad hay que instalarlo:** Safari puede borrar los datos de una web que no se abre en 7 días. Instalada en la pantalla de inicio no le pasa. La portada lo recomienda en iPad cuando el juego no está instalado.
- **En Android** se pide al navegador almacenamiento persistente para que no borre el progreso si falta espacio.

### D-18 · PWA instalable y jugable sin conexión — Aprobada (09/12/2026)

Con `vite-plugin-pwa` el juego se instala en la tablet como una app, se abre a pantalla completa y funciona sin internet, por ejemplo en un viaje.

- **Android (Chrome):** botón «Instalar juego» en Ajustes, con el aviso de instalación del propio navegador.
- **iPad (Safari):** no hay aviso de instalación, así que el juego muestra cómo hacerlo: Compartir → «Añadir a pantalla de inicio».

### D-19 · Publicación en Vercel — Aprobada (09/12/2026)

Como el resto de proyectos. Un sitio estático, sin variables de entorno.

### D-20 · Calidad proporcionada al proyecto — Aprobada (09/12/2026)

- **Vitest** para toda la lógica pura y para validar los niveles.
- **Playwright** con una prueba de humo: el juego arranca, se llega al nivel 1 y no hay errores en consola.
- ESLint, Prettier y CI en GitHub Actions.
- Sin objetivo de cobertura del 100 %: la prueba de verdad es que la jugadora se divierta (ver las partidas de prueba en [05 · Fases](05-fases.md)).

### D-21 · Licencias del repositorio público — Aprobada (09/12/2026)

El código se publica con licencia **MIT**. Los gráficos y sonidos de terceros conservan su licencia (solo CC0 o CC BY), listada en `CREDITS.md`. El README, en español, explica qué es el juego y cómo jugarlo o instalarlo, sin datos de la familia.

### D-22 · Música y efectos sintetizados en el navegador — Aprobada (09/12/2026)

En vez de descargar grabaciones, los villancicos («Noche de paz» y «Jingle Bells», de dominio público) se tocan con arreglos propios en un sintetizador Web Audio, igual que los efectos. No hay archivos de sonido de terceros, el juego pesa poco y funciona sin conexión. Si más adelante se quiere un sonido más real, se puede cambiar por grabaciones CC0 o CC BY apuntadas en `CREDITS.md`.

- **Excepción (10/12/2026):** la voz sintetizada del «¡Jo, jo, jo!» no convencía, así que es una grabación CC0 de Freesound recortada (unos 33 KB). Se guarda para jugar sin conexión como el resto del juego.

### D-23 · En la tablet se lanza tocando la pantalla — Aprobada (09/12/2026)

Se quita el botón rojo de lanzar. Un toque corto en cualquier parte de la pantalla lanza el regalo, y arrastrar el dedo en cualquier parte mueve el trineo. Así la pantalla queda más limpia y no hay que buscar el botón con la vista mientras se apunta.

### D-24 · Estilo «caramelo» con cielo de noche azul — Aprobada (10/12/2026)

Se redibuja todo el arte con un aire de juego infantil de colores vivos, como Avatar World, pero con dibujos propios: no se copia ningún personaje ni recurso de ese juego.

- **Contorno grueso morado oscuro** (`#3b2250`) en todos los dibujos y textos, en lugar de formas sin contorno.
- **Colores caramelo:** rosa, menta, lila, amarillo y melocotón, con una sola sombra más oscura por color y un brillo blanco en las formas redondas.
- **Personajes cabezones:** Santa, los renos y los obstáculos con cara tienen la cabeza grande, ojos con brillo y mejillas sonrosadas.
- **Cielo de noche azul**, más luminoso que el actual, con colinas azules. Se eligió frente a un atardecer lila porque se parece más a Nochebuena y los colores resaltan más.
- **Interfaz gordita:** botones con relieve y brillo, paneles azules con borde morado, marcador en píldoras color crema, y títulos, botones y números en Titan One.
- **Textos largos en Fredoka** (SIL OFL, de Google Fonts): redondeada y fácil de leer. Titan One es demasiado gruesa para frases largas.
- **Lo que no cambia:** reglas, niveles, tamaños de choque, controles, sonidos y estructura del código. Solo cambian los dibujos y los colores.

Las maquetas aprobadas están en [04 · Arte y sonido](04-arte-sonido.md#estilo-caramelo-fase-7).
