// Autodiagnóstico de la página de consultoría.
// Es una orientación para quien no es técnico: cada respuesta suma puntos a una o
// varias áreas, y al final se muestran las que más pesan. No reemplaza un
// diagnóstico real, que requiere ver la operación de cerca.

export type AreaId = 'integracion' | 'reportes' | 'automatizacion' | 'procesos' | 'documentacion' | 'infraestructura' | 'gestion';

export interface Area {
  id: AreaId;
  label: string;
  icon: string;
  /** Qué significa, en una frase sin jerga. */
  summary: string;
  /** Qué haría, en beneficios. */
  actions: string[];
  /** Proyecto real donde resolví algo parecido. */
  example?: { label: string; id: string };
}

export const areas: readonly Area[] = [
  {
    id: 'integracion',
    label: 'Conectar tus sistemas',
    icon: 'heroicons:arrows-right-left',
    summary: 'La información se carga más de una vez porque los sistemas no se pasan datos entre sí.',
    actions: ['Que un dato se cargue una sola vez y llegue solo a donde se necesita.', 'Menos errores de tipeo y menos diferencias entre áreas.'],
    example: { label: 'Base central para integrar sistemas', id: 'hpetersen-datawarehouse-interno-integraciones-corporativas' },
  },
  {
    id: 'reportes',
    label: 'Números confiables y a tiempo',
    icon: 'heroicons:chart-bar',
    summary: 'Los reportes tardan, se arman a mano o no coinciden entre áreas, y cuesta decidir con ellos.',
    actions: ['Reportes que salen solos y con los mismos números para todos.', 'Información lista en minutos, no en días.'],
    example: { label: 'Reportes que pasaron de horas a segundos', id: 'hpetersen-optimizacion-performance-ssrs' },
  },
  {
    id: 'automatizacion',
    label: 'Automatizar tareas repetitivas',
    icon: 'heroicons:clock',
    summary: 'Tu equipo pierde horas en tareas que se repiten igual todos los días.',
    actions: ['Que lo rutinario lo haga el sistema.', 'Recuperar horas del equipo para trabajo que sí necesita a una persona.'],
    example: { label: 'Reportes contables automatizados', id: 'hpetersen-reporting-contable-financiero' },
  },
  {
    id: 'procesos',
    label: 'Ordenar los procesos',
    icon: 'heroicons:wrench-screwdriver',
    summary: 'Los trámites pasan por muchas manos, se demoran o se pierden en el camino.',
    actions: ['Menos pasos y responsables claros en cada etapa.', 'Saber en qué estado está cada pedido sin tener que preguntar.'],
    example: { label: 'Control de comedor resuelto en una semana', id: 'hpetersen-gestion-comedor-interno-powerapps' },
  },
  {
    id: 'documentacion',
    label: 'No depender de una persona',
    icon: 'heroicons:document-text',
    summary: 'Hay cosas que solo una persona sabe hacer, y si falta, el trabajo se frena.',
    actions: ['Procesos y sistemas documentados en un lugar fácil de consultar.', 'Que alguien nuevo aprenda en días, no en semanas.'],
    example: { label: 'Base de conocimiento interna', id: 'hpetersen-implementacion-wikijs' },
  },
  {
    id: 'infraestructura',
    label: 'Sistemas estables',
    icon: 'heroicons:server-stack',
    summary: 'Las caídas y los sistemas viejos frenan el trabajo y te enterás de los problemas tarde.',
    actions: ['Servidores y redes ordenados, con respaldo.', 'Avisos antes de que un problema llegue al cliente.'],
    example: { label: 'Mesa de ayuda e inventario de equipos', id: 'hpetersen-implementacion-glpi' },
  },
  {
    id: 'gestion',
    label: 'Un sistema de gestión a tu medida',
    icon: 'heroicons:building-library',
    summary: 'Parte del trabajo vive en papel, planillas sueltas o mensajes, y es difícil seguirlo.',
    actions: ['Pasar del papel y las planillas a un sistema que todos usan.', 'Ver pedidos, clientes y pendientes en un solo lugar.'],
    example: { label: 'App móvil que reemplazó al papel', id: 'hpetersen-bitacora-servicios-powerapps' },
  },
];

export interface Question {
  id: string;
  text: string;
  /** Ejemplo concreto para que se entienda la pregunta. */
  hint: string;
  weights: Partial<Record<AreaId, number>>;
}

export interface QuestionGroup {
  title: string;
  questions: Question[];
}

/** Las respuestas valen 0 (no), 1 (a veces) o 2 (seguido). */
export const answerScale = [
  { value: 0, label: 'No' },
  { value: 1, label: 'A veces' },
  { value: 2, label: 'Seguido' },
] as const;

export const questionGroups: readonly QuestionGroup[] = [
  {
    title: 'Datos y sistemas',
    questions: [
      { id: 'doble-carga', text: '¿Cargan los mismos datos en más de un sistema o planilla?', hint: 'Por ejemplo, un cliente que se anota en el sistema de ventas y otra vez en el de facturación.', weights: { integracion: 3, automatizacion: 1 } },
      { id: 'reportes-manuales', text: '¿Los reportes se arman a mano, juntando planillas?', hint: 'Alguien copia números de varios lados a un Excel cada semana o cada mes.', weights: { reportes: 3, automatizacion: 2 } },
      { id: 'numeros-distintos', text: '¿Los números de un área no coinciden con los de otra?', hint: 'Ventas dice una cifra y administración otra.', weights: { reportes: 3, integracion: 2 } },
      { id: 'reportes-lentos', text: '¿Un reporte importante tarda horas o días en estar listo?', hint: 'O hay que pedírselo a una persona en particular.', weights: { reportes: 3, documentacion: 1 } },
    ],
  },
  {
    title: 'El trabajo diario',
    questions: [
      { id: 'papel', text: '¿Parte del trabajo se registra en papel o en planillas sueltas?', hint: 'Órdenes de trabajo, horas, pedidos o inventario anotados a mano.', weights: { gestion: 3, procesos: 1 } },
      { id: 'tareas-repetidas', text: '¿Hay tareas que alguien repite todos los días de la misma forma?', hint: 'Copiar datos, mandar los mismos correos o actualizar la misma planilla.', weights: { automatizacion: 3 } },
      { id: 'muchas-manos', text: '¿Un pedido o trámite pasa por muchas manos y se demora?', hint: 'Nadie sabe bien en qué paso está ni quién lo tiene.', weights: { procesos: 3, automatizacion: 1 } },
      { id: 'se-pierden', text: '¿Se pierden pedidos, mensajes o pendientes entre áreas?', hint: 'Cosas que quedaron en un WhatsApp o en un correo y nadie siguió.', weights: { procesos: 2, gestion: 2 } },
    ],
  },
  {
    title: 'Estabilidad y conocimiento',
    questions: [
      { id: 'una-persona', text: '¿Hay cosas que solo una persona sabe hacer?', hint: 'Si esa persona se enferma o se va, el trabajo se frena.', weights: { documentacion: 3 } },
      { id: 'nuevos', text: '¿Cuando entra alguien nuevo, aprender le lleva semanas?', hint: 'Porque no hay nada escrito y todo se explica de palabra.', weights: { documentacion: 2, procesos: 1 } },
      { id: 'caidas', text: '¿Se cae el sistema, internet o el servidor y se frena el trabajo?', hint: 'Aunque sea por un rato.', weights: { infraestructura: 3 } },
      { id: 'tarde', text: '¿Te enterás de los problemas cuando un cliente ya se quejó?', hint: 'Un sistema que dejó de andar y nadie lo notó.', weights: { infraestructura: 2, automatizacion: 1 } },
      { id: 'viejos', text: '¿Usan sistemas viejos que nadie se anima a tocar?', hint: 'Funcionan, pero cada cambio da miedo.', weights: { infraestructura: 2, integracion: 1 } },
    ],
  },
];

export const questions: readonly Question[] = questionGroups.flatMap((g) => g.questions);

export interface Option {
  id: string;
  label: string;
}

export const industries: readonly Option[] = [
  { id: 'salud', label: 'Salud' },
  { id: 'comercio', label: 'Comercio o distribución' },
  { id: 'industria', label: 'Industria, maquinaria o construcción' },
  { id: 'servicios', label: 'Servicios profesionales o contables' },
  { id: 'finanzas', label: 'Banca o finanzas' },
  { id: 'educacion', label: 'Educación' },
  { id: 'energia', label: 'Energía o agro' },
  { id: 'otro', label: 'Otro rubro' },
];

export const sizes: readonly Option[] = [
  { id: '1-10', label: 'Hasta 10 personas' },
  { id: '11-50', label: 'De 11 a 50' },
  { id: '51-200', label: 'De 51 a 200' },
  { id: '200+', label: 'Más de 200' },
];

export const systemCounts: readonly Option[] = [
  { id: 'papel', label: 'Casi todo en papel o Excel' },
  { id: '1-2', label: '1 o 2 sistemas' },
  { id: '3-5', label: 'Entre 3 y 5' },
  { id: '6+', label: 'Más de 5' },
];

/** Lo que más le importa resolver: suma un empujón a las áreas relacionadas. */
export const goals: readonly (Option & { boost: Partial<Record<AreaId, number>> })[] = [
  { id: 'tiempo', label: 'Ahorrar tiempo del equipo', boost: { automatizacion: 3, procesos: 2 } },
  { id: 'numeros', label: 'Tener números confiables para decidir', boost: { reportes: 3, integracion: 2 } },
  { id: 'personas', label: 'Dejar de depender de personas clave', boost: { documentacion: 3, procesos: 1 } },
  { id: 'estabilidad', label: 'Que los sistemas no se caigan', boost: { infraestructura: 3 } },
  { id: 'crecer', label: 'Crecer sin que se desordene todo', boost: { gestion: 2, procesos: 2, integracion: 1 } },
];

export const timings: readonly Option[] = [
  { id: 'ya', label: 'Cuanto antes' },
  { id: 'meses', label: 'En los próximos meses' },
  { id: 'explorando', label: 'Solo estoy viendo opciones' },
];

export const diagnosisNotes: readonly string[] = [
  'Es una orientación según tus respuestas, no un diagnóstico. Un diagnóstico real requiere ver tu operación de cerca.',
  'Si me contás tu caso, te propongo soluciones y, si te interesa, te paso una cotización.',
  'El costo depende del tamaño de tu empresa y del alcance del trabajo.',
];
