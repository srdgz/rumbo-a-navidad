export const texts = {
  title: "Rumbo a Navidad",
  hud: {
    delivered: (delivered: number, min: number) =>
      delivered >= min ? `Entregados ${delivered} ✓` : `Entregados ${delivered} / ${min}`,
    gifts: (gifts: number) => `× ${gifts}`,
    throw: "Lanzar",
  },
  hints: {
    keyboard: "↑ ↓ para volar · Espacio o Intro para lanzar el regalo",
    touch: "Arrastra a la izquierda para volar · Toca el botón para lanzar",
  },
  popups: {
    perfect: "¡Perfecto!",
    repeat: "¡Ya tiene regalo!",
    burned: "¡Uy, quema!",
    miss: "¡Plof!",
    empty: "¡No quedan regalos!",
    special: "¡La chimenea de casa!",
    cookie: "¡Ñam! +1 ♥",
    cookieFull: "¡Ñam!",
    giftbox: "+1 regalo",
    bell: "¡Campana dorada!",
    warning: "!",
  },
  results: {
    completed: "¡Nivel completado!",
    almost: "¡Casi!",
    tired: "¡Los renos necesitan descansar!",
    missing: (count: number) => (count === 1 ? "Faltó 1 regalo" : `Faltaron ${count} regalos`),
    delivered: (delivered: number, total: number) => `Regalos entregados: ${delivered} de ${total}`,
    leftover: (points: number) => `Regalos que sobraron: +${points}`,
    score: (score: number) => `Puntos: ${score}`,
    bell: "¡Encontraste la campana dorada!",
    again: "Otra vez",
    next: "Siguiente",
  },
} as const;
