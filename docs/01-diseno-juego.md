# 01 · Diseño del juego

Documentos relacionados: [00 · Decisiones](00-decisiones.md) · [02 · Niveles](02-niveles.md) · [03 · Arquitectura](03-arquitectura.md) · [04 · Arte y sonido](04-arte-sonido.md) · [05 · Fases](05-fases.md)

## Idea en una frase

Es Nochebuena y Santa tiene que repartir los regalos de un barrio antes del amanecer: vuela esquivando lo que haya en el cielo y acierta con cada regalo en su chimenea.

## Bucle de juego

1. **Despegue:** el trineo arranca desde un tejado con una animación corta (unos 2 segundos sin peligro).
2. **Vuelo:** el mundo avanza solo. Aparecen casas con chimeneas, obstáculos y cosas que recoger.
3. **Reparto:** al acercarse a una chimenea, la jugadora calcula el momento y lanza el regalo.
4. **Llegada:** al final del recorrido aparece una bandera de meta y la pantalla de resultados con puntos y estrellas.

Un nivel dura entre 60 y 120 segundos, así que da para jugar «solo uno más».

## Controles

| Acción        | Ordenador           | Tablet                             |
| ------------- | ------------------- | ---------------------------------- |
| Subir y bajar | Flechas ↑ ↓ o W / S | Arrastrar el dedo por la pantalla  |
| Lanzar regalo | Espacio o Intro     | Tocar la pantalla                  |
| Pausa         | P o Esc             | Botón de pausa arriba a la derecha |

- **En la tablet el arrastre es relativo:** el trineo se mueve lo mismo que el dedo, pero no salta a donde está el dedo. Así el dedo no tapa el trineo y se puede empezar a arrastrar desde cualquier punto.
- El trineo acelera y frena con suavidad, sin saltos bruscos.
- Los textos de ayuda muestran las teclas o los gestos según el último tipo de control que se haya usado.
- **En la tablet un toque corto lanza** (dura menos de 0,28 s y el dedo se mueve menos de 18 px). Si el dedo se desliza, es un arrastre y solo mueve el trineo. Se puede jugar con un dedo o con un pulgar para volar y el otro para lanzar.
- Lanzar tiene una espera de 0,4 s para que no salgan muchos regalos de golpe.

## El trineo

- Se mueve solo en vertical, entre el cielo y una **altura mínima** por encima de los tejados más bajos.
- **Volar bajo** ayuda a apuntar, pero hay más edificios, antenas y muñecos de nieve con los que chocar. **Volar alto** es más seguro y más difícil para apuntar. Esa decisión es el corazón del juego.
- **Zona de choque tolerante:** el área que cuenta para un choque es más pequeña que el dibujo (aprox. el 70 %). Los roces que «casi tocan» no cuentan, y eso se nota como justo.

## El regalo

- **Física:** el regalo sale con la velocidad horizontal del trineo y cae por la gravedad. En pantalla parece caer recto bajo el trineo mientras la chimenea se acerca, así que hay que soltarlo con antelación.
- **Línea de trayectoria:** una curva de puntos que termina en una pequeña X donde caerá el regalo. Se ve según la dificultad y el nivel (D-04).
- **Acierto:** el regalo debe entrar por la boca de la chimenea, cayendo y desde arriba.
  - Boca de la chimenea más un margen de 12 px por lado: **acierto**.
  - En el tercio central de la boca: **¡Perfecto!** con puntos extra.
- **Fallo:** si cae en el tejado o en el suelo, rebota con un «plof» y desaparece. No quita corazones, solo se pierde ese regalo.
- **Saco de regalos:** cada nivel da un número limitado (chimeneas del nivel más los de sobra de D-07). Se ven en el marcador.

## Chimeneas

| Tipo                   | Cómo se reconoce                         | Qué pasa al lanzar ahí                                                           |
| ---------------------- | ---------------------------------------- | -------------------------------------------------------------------------------- |
| **Normal**             | Una estrellita brillando encima          | Acierto: puntos y la casa enciende sus luces                                     |
| **Encendida**          | Humo gris que sube y llamitas en la boca | El regalo se chamusca: −50 puntos y se corta la racha, pero no se pierde corazón |
| **Especial** (nivel 8) | Una estrella grande y dorada             | Final del juego                                                                  |

Las chimeneas encendidas no se distinguen solo por el color: también por la forma del humo y de las llamas.

## Obstáculos

Se presentan de uno en uno a lo largo de los niveles (ver [02 · Niveles](02-niveles.md)).

| Obstáculo                   | Comportamiento                                                                  |
| --------------------------- | ------------------------------------------------------------------------------- |
| Nube de tormenta            | Quieta. Cada pocos segundos brilla un relámpago suave que avisa de que está ahí |
| Pájaros                     | Cruzan en línea recta o en ola, a veces en bandada                              |
| Globo                       | Sube despacio desde abajo                                                       |
| Edificio alto, antena, faro | Fijos, crecen desde el suelo. Obligan a subir                                   |
| Muñeco de nieve             | En el suelo entre casas, lanza bolas de nieve en arco hacia arriba              |
| Avión                       | Rápido y en línea recta. Un aviso «!» aparece en el borde derecho 1,5 s antes   |
| Ráfaga de viento            | Zona marcada con remolinos: empuja el trineo y desvía los regalos               |
| Niebla                      | Banco de niebla que tapa parte de la pantalla durante un tramo                  |

Al chocar: se pierde un corazón, suena un «bonk», el trineo parpadea 1,5 s sin poder recibir golpes y el obstáculo sale despedido de forma cómica.

## Cosas que recoger

| Objeto            | Efecto                                     |
| ----------------- | ------------------------------------------ |
| Estrella          | +10 puntos                                 |
| Galleta con leche | Recupera un corazón (sin pasar del máximo) |
| Regalo extra      | +1 regalo en el saco                       |
| Campana dorada    | Una por nivel, escondida (D-09)            |

## Puntos

| Acción                              | Puntos                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| Regalo en chimenea                  | 100                                                                                    |
| ¡Perfecto!                          | +50                                                                                    |
| Racha                               | ×2 desde el 3.er acierto seguido, ×3 desde el 6.º. Un fallo o un choque corta la racha |
| Estrella                            | 10                                                                                     |
| Regalo en chimenea encendida        | −50                                                                                    |
| Regalos que sobran al llegar a meta | 20 cada uno                                                                            |

## Estrellas y avance

- Las estrellas siguen D-06: completar, todas las chimeneas y sin perder corazones.
- **Completar:** llegar a meta con al menos el mínimo de regalos entregados del nivel.
- Llegar a meta sin el mínimo muestra «¡Casi!» con los regalos que faltaron y el botón «Otra vez».
- Completar un nivel abre el siguiente en el mapa.

## Pantallas

| Pantalla        | Contenido                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------- |
| Portada         | Título, Santa volando, «Jugar», «Ajustes» y, si está abierto, «Modo infinito»               |
| Nombre          | Solo la primera vez: «¿Cómo te llamas?»                                                     |
| Mapa de niveles | Camino nevado con los 8 niveles, sus estrellas y su campana                                 |
| Nivel           | Juego con marcador: corazones, regalos que quedan, entregados / objetivo, puntos y pausa    |
| Pausa           | Seguir, Reiniciar, Ir al mapa, música y efectos                                             |
| Modo infinito   | Reglas, récord, elegir trineo rojo o dorado (el dorado, con las 8 campanas) y «¡A volar!»   |
| Resultados      | Estrellas animadas una a una, puntos, récord, «Siguiente», «Otra vez» y «Mapa»              |
| Ajustes         | Dificultad, volumen de música y efectos, cambiar nombre, borrar progreso (con confirmación) |
| Final           | Tras el nivel 8: Santa vuelve al Polo Norte con un mensaje para la jugadora                 |

En el modo infinito, los resultados muestran el tiempo de vuelo, los regalos entregados, los puntos y el récord, con «Otra vez» y «Salir» (a la portada). En la pausa, «Ir al mapa» se cambia por «Salir».

## Ayudas para aprender

En el nivel 1 aparecen mensajes cortos en el momento justo, sin parar el juego más de lo necesario:

1. «Usa ↑ ↓ para volar» (o «Arrastra el dedo aquí»).
2. Primera chimenea: el juego se ralentiza un momento y aparece «¡Ahora! Lanza el regalo».
3. Primer fallo: «Suelta el regalo un poco antes: la línea de puntos te ayuda».

Estas ayudas salen hasta que se completa el nivel 1 por primera vez. En los demás niveles, al empezar se ve un momento «Nivel N · Nombre».

## Accesibilidad y bienestar

- Textos grandes y en mayúsculas y minúsculas, con contraste alto sobre el cielo nocturno.
- Los relámpagos son destellos suaves: nada de parpadeos rápidos a pantalla completa.
- Sonido y música se controlan por separado. El juego se entiende también sin sonido.
- Pausa automática si la pestaña o la app pasan a segundo plano.
