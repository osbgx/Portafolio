export const rescueIntro = [
  'Si desaparezco un rato, probablemente estoy ayudando a algún animal. No lo digo como cosa heroica. Simplemente pasa. Aparece alguien chiquito, asustado o perdido, y bueno... side quest aceptada.',
  'En mi casa los rescates no empezaron conmigo. Mis padres ya lo hacían antes de que yo naciera. Así que no recuerdo "el primer rescate". Para mi simplemente era parte del mundo. Si alguien necesita ayuda y podés hacer algo, hacés algo.',
] as const;

export const rescueGuildStats = [
  { value: '100+', label: 'encounters helped', note: 'helped, rescued, fed, moved, treated or guided' },
  { value: '17', label: 'cats currently in the guild', note: 'guild size exceeded recommended limits' },
  { value: '2', label: 'dogs currently in the guild', note: 'loyal chaos units online' },
  { value: '2', label: 'opossums registered', note: 'rare encounters remembered' },
  { value: 'ACTIVE', label: 'medical cases', note: 'food, meds, vet routes and castration queue' },
] as const;

export const rescueDexEntries = [
  {
    type: 'CAT',
    icon: 'ra-cat',
    encounterRate: 'Extremely high',
    status: 'self-rescue compatible',
    notes: 'Appears, evaluates the base, decides to stay.',
  },
  {
    type: 'DOG',
    icon: 'ra-wolf-head',
    encounterRate: 'Common',
    status: 'loyal chaos unit',
    notes: 'Takes space, gives affection, unlocks unexpected expenses.',
  },
  {
    type: 'OPOSSUM',
    icon: 'ra-rabbit',
    encounterRate: 'Rare',
    status: 'registered in save file',
    notes: 'Not the main symbol, but rare encounters are remembered.',
  },
  {
    type: 'BIRD',
    icon: 'ra-raven',
    encounterRate: 'Uncommon',
    status: 'fragile encounter',
    notes: 'Requires care, calm and zero stupid movements.',
  },
] as const;

export const rescueFieldNotes = [
  {
    id: 'auto-rescue-system',
    number: '01',
    title: 'Auto Rescue System',
    text: [
      'Algunos gatos no esperan a ser rescatados. Llegan, comen, duermen, se instalan y de pronto ya forman parte del inventario permanente.',
      'Uno cree que está "viendo qué hacer". El gato ya decidió que la quest terminó.',
    ],
  },
  {
    id: 'failed-tame-attempt',
    number: '02',
    title: 'Failed Tame Attempt',
    text: [
      'Una vez fuimos a la casa de unos abuelitos con una colonia de gatos que no paraba de crecer. La idea era capturar la mayor cantidad posible para una jornada de castración.',
      'Todo iba razonablemente bien hasta que intenté agarrar a unos pequeños. La mamá decidió defenderlos con toda la lógica del mundo y cero respeto por mi hitbox facial.',
      'Yo estaba en la puerta para que no escaparan. Ella me salto a la cara, uso mi cabeza como plataforma y pasó por encima.',
      'Claramente no tenía suficiente nivel para esa misión.',
    ],
  },
  {
    id: 'rare-encounter',
    number: '03',
    title: 'Rare Encounter',
    text: [
      'Entre tantos gatos y perros, dos zarigüeyas quedaron registradas en el save file simplemente porque eran distintas.',
      'No son mi símbolo principal. Son más bien esos encuentros raros que aparecen una vez cada muchas rutas y después quedan guardados en la memoria.',
    ],
  },
] as const;

export const rescueCareRoute = [
  'Detectar',
  'Acercarse con paciencia',
  'Capturar si hay urgencia',
  'Veterinaria',
  'Amansar',
  'Castración / adopción',
] as const;

export const rescueShinyMoment = {
  title: 'SHINY MOMENT',
  text: 'No todos los rescates son épicos. A veces el shiny es simplemente ver a alguien que llegó asustado dormir tranquilo por primera vez.',
} as const;

export const rescueHardPart = [
  'Lo más difícil no es rescatar. Es aceptar que no puedo salvarlos a todos.',
  'Pero cuando veo un animal que necesita ayuda, me cuesta mucho mirar a otro lado. No porque quiera hacer algo heroico, sino porque si puedo ayudar, siento que debo hacerlo.',
] as const;

export const rescueSupportCopy = [
  'Actualmente la guild tiene 17 gatos y 2 perros. Algunos tienen condiciones crónicas o recurrentes, y entre comida, veterinaria, medicación y castraciones, el mantenimiento del servidor sale caro.',
  'Si querés ayudar, cualquier apoyo suma, ya sea comida, medicación, veterinaria o compartir casos cuando alguno busca hogar.',
  'No es obligatorio. Pero la guild lo agradece.',
] as const;
