// v3.47 Reglamento vigente: enlaces oficiales de la FIVB y resumen (con palabras de Remate) de los cambios
// aprobados en el 40º Congreso de la FIVB (Punta Cana, 20–22 de noviembre de 2026). La FIVB todavía no publica la
// edición nueva del reglamento: cuando lo haga, se cambia OFFICIAL y se quita la nota de PENDING.
export const UPDATED = '2026-12-22';
export const OFFICIAL = [
  { t: 'Reglas Oficiales de Voleibol FIVB 2025-2028 (español)', d: 'El reglamento completo vigente, en PDF. Los cambios de 2026 están abajo.', url: 'https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-SP-v02.pdf', pdf: true },
  { t: 'Official Volleyball Rules 2025-2028 (inglés)', d: 'La versión original en inglés.', url: 'https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-EN-v05.pdf', pdf: true },
  { t: 'Página de reglas de la FIVB', d: 'Ahí aparece primero la edición nueva cuando la publiquen.', url: 'https://www.fivb.com/volleyball/the-game/official-volleyball-rules/' },
];
export const PENDING = 'La FIVB aprobó estos cambios en su Congreso de noviembre de 2026, pero todavía no publica el PDF de la edición nueva. Mientras, lo vigente es el reglamento 2025-2028 con los cambios de abajo.';
export const LOCAL = 'Las ligas municipales, escolares y estatales tardan en adoptar los cambios. Antes de cada torneo pregunta qué reglamento usan: techo, movimientos en la recepción, doble contacto y número de cambios son lo que más cambia.';
// n: regla · t: título · antes: cómo era (vacío si es una aclaración o no estamos seguros de cómo era) · ahora: lo que cambia (lista) · ojo: el detalle que más se equivoca
export const CHANGES = [
  { n: '10.1.1.4', t: 'Balón que toca el techo', antes: 'Cualquier balón que tocaba el techo era fuera.',
    ahora: ['Si el 1º o 2º toque del equipo manda el balón al techo (techo, vigas, cubo de video...) una o más veces, la jugada sigue, siempre que pegue y rebote de su propio lado (sobre su campo o su zona libre) y siga jugable de ese lado de la red.',
      'También sigue si, en el 1º toque, el balón cruza a la zona libre rival por fuera de la antena y se recupera por fuera de esa misma antena.'],
    ojo: 'Es falta si pega en el techo y cae del lado rival, o si es el 3er toque.' },
  { n: '7.4', t: 'Posición del equipo receptor', antes: 'Había que esperar al golpe del saque para moverse.',
    ahora: ['Al silbato, los dos equipos dentro de su campo (menos el sacador) y el receptor en orden de rotación.',
      'El receptor puede dejar su lugar en cuanto empieza la acción de saque: un paso, el lanzamiento del balón o cualquier movimiento de brazos o piernas para sacar.',
      'Si alguien está fuera de su lugar al silbato o antes de que empiece la acción de saque, es falta; el 2º árbitro espera al golpe del saque para pitarla.',
      'El equipo que saca puede ocupar cualquier posición.'],
    ojo: 'Botar el balón o tomar aire NO es el inicio del saque.' },
  { n: '9.3', t: 'Doble contacto', antes: 'En la colocación, dos contactos seguidos eran doble toque.',
    ahora: ['1º toque del equipo: contactos seguidos en una sola acción no son falta, aunque el balón pase así al campo rival.',
      '2º toque (pase de manos altas a un compañero): contactos seguidos en una misma acción ya no son falta, si el balón no se retiene ni se acompaña.',
      'Sí es falta cuando se ve claro que el jugador tocó dos veces (se le resbala y le pega en la cabeza, por ejemplo) y en un golpe de ataque con doble contacto (salvo el 1º toque).'],
    ojo: 'La retención (balón retenido, acompañado o conducido) sigue siendo falta siempre (regla 9.3.3).' },
  { n: '13.1.2', t: 'Finta («tip») y ataque a dos manos', antes: '',
    ahora: ['Finta legal: con una mano, contacto corto y balón en línea recta (sin cambiar de dirección durante el contacto).',
      'Falta: ataque con dos manos, contacto largo o cambio de dirección durante el contacto (por ejemplo, para mandarlo al bloqueo y fuera).',
      'Ataque a dos manos: falta si el balón que viene de tu campo va al rival con las dos manos hacia abajo, o si se empuja contra el bloqueo. Un pase de dedos a dos manos con parábola un poco ascendente es legal.'],
    ojo: 'Una mano, corto y recto: así no la pitan.' },
  { n: '15.1', t: 'Sustituciones', antes: '6 por set.', ahora: ['8 sustituciones por set por equipo. Siguen 2 tiempos fuera por set.', 'Las entradas y salidas del líbero no cuentan como sustitución.'], ojo: 'Revisa cuántas permite tu liga: muchas siguen con 6.' },
  { n: '19.1', t: 'Nómina y líbero', antes: '',
    ahora: ['Hasta 2 líberos por equipo, elegidos de la lista de la hoja del partido.', 'En competencias FIVB: nómina de 12 a 14 jugadores, con al menos 1 líbero.', 'Usar 2 líberos, o bajar de 2 a 1, se puede decidir hasta una hora antes del partido.'],
    ojo: 'El mínimo de 1 líbero es para competencias FIVB; tu liga puede no exigirlo.' },
  { n: '7.2.1', t: 'Calentamiento oficial', antes: '',
    ahora: ['Si los equipos ya tuvieron cancha propia antes: 6 minutos juntos en la red; si no, 10 minutos.', 'En competencias FIVB: 7 minutos juntos en la red y luego dos periodos separados de 90 segundos para el saque. Saca primero el equipo A; el B espera fuera de la cancha.'],
    ojo: 'Planea tu calentamiento previo para llegar ya caliente: en la red el tiempo es corto.' },
];
export const ALSO = 'El Congreso también aprobó cambios en la comunicación entre el entrenador y los árbitros. Los agregamos aquí en cuanto la FIVB publique el detalle.';
export const SOURCES = [
  ['Reglas oficiales FIVB 2025-2028', 'https://www.fivb.com/volleyball/the-game/official-volleyball-rules/'],
  ['FIVB: el 40º Congreso aprueba los cambios de reglas (noviembre de 2026)', 'https://www.fivb.com/global-growth-and-strategic-progress-take-centre-stage-on-day-one-of-40th-fivb-world-congress/'],
  ['FIVB: pruebas de reglas para 2026 (techo, doble contacto, posición, sustituciones, nómina)', 'https://www.fivb.com/fivb-board-of-administration-approves-rule-tests-for-2026-competitions/'],
];

// v3.48: reglas de la liga (Ajustes → Reglas de mi liga). «fivb2026» por defecto.
export const RULESETS = {
  fivb2026: { name: 'FIVB con los cambios de 2026', subs: 8, timeouts: 2 },
  anteriores: { name: 'FIVB anteriores (2025-2028 sin los cambios de 2026)', subs: 6, timeouts: 2 },
};
export const ruleLimits = (k) => RULESETS[k] || RULESETS.fivb2026;
// Lo que cambia si tu liga sigue con las reglas anteriores (se muestra en Teoría y en Reglamento).
export const OLD_RULES = [
  'Techo: cualquier balón que toca el techo es fuera.',
  'Recepción: el equipo que recibe debe quedarse en su lugar hasta el golpe del saque.',
  'Colocación: dos contactos seguidos al colocar son doble toque (falta).',
  '6 sustituciones por set, no 8.',
];
