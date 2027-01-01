export interface FAQ {
  q: string;
  a: string;
}

export interface ApproachStep {
  step: string;
  icon: string;
  title: string;
  desc: string;
}

export interface AutomationItem {
  title: string;
  desc: string;
  /** La misma idea en términos técnicos, sin nombrar herramientas puntuales. */
  tech: string;
  icon: string;
}

export const approachSteps: readonly ApproachStep[] = [
  { step: '01', icon: 'heroicons:clipboard-document-list', title: 'Entiendo el problema', desc: 'Me contás qué se traba, cómo trabajan hoy y qué herramientas usan. Primero entiendo, después propongo.' },
  { step: '02', icon: 'heroicons:puzzle-piece', title: 'Propongo soluciones', desc: 'Te paso opciones concretas y aplicables, con lo que implica cada una. Si te interesa, preparo la cotización.' },
  { step: '03', icon: 'heroicons:rocket-launch', title: 'Implemento por etapas', desc: 'Entregas parciales y documentación clara. Acompaño hasta que todo funcione sin depender de mí.' },
];

export const automationItems: readonly AutomationItem[] = [
  { title: 'Flujos de trabajo', desc: 'Los pasos que hoy se hacen a mano entre un sistema y otro pasan a hacerse solos.', tech: 'Automatizaciones entre plataformas y scripts a medida', icon: 'heroicons:arrows-right-left' },
  { title: 'Tareas repetitivas', desc: 'Lo que el equipo repite todos los días lo hace el sistema, y ese tiempo vuelve a lo importante.', tech: 'Bots y tareas programadas', icon: 'heroicons:clock' },
  { title: 'Datos sincronizados', desc: 'La información pasa de un sistema a otro sin copiar y pegar, y los números coinciden en todas las áreas.', tech: 'ETL y sincronización entre bases de datos', icon: 'heroicons:circle-stack' },
  { title: 'Monitoreo y alertas', desc: 'Te enterás de un problema antes de que lo note un cliente.', tech: 'Tableros, alertas y monitoreo de servicios', icon: 'heroicons:bell' },
];

export const faqs: readonly FAQ[] = [
  { q: '¿Cuánto cuesta una consultoría?', a: 'Depende del tamaño de la empresa, de la responsabilidad del trabajo y del alcance: no es lo mismo una ferretería de barrio que un centro médico. Se cobra por servicio o por hora, y siempre te paso la cotización antes de empezar.' },
  { q: '¿Cómo empezamos?', a: 'Me contás qué se traba en tu operación y qué querés lograr. Te propongo soluciones y, si te interesa, preparo una cotización con alcance, entregables y plazos. Si hace falta un diagnóstico en profundidad, lo cotizo como una etapa aparte, porque suele requerir estar en tu empresa.' },
  { q: '¿Cuánto tiempo toma una consultoría típica?', a: 'Depende del alcance. Un diagnóstico toma 1 a 2 semanas, una integración chica 4 a 6 semanas, y un proyecto completo de sistemas 2 a 3 meses o más.' },
  { q: '¿Trabajás de forma remota o necesitás estar presente?', a: 'La mayor parte del trabajo lo hago de forma remota. Para diagnósticos, puestas en marcha o implementaciones críticas, voy a tu empresa.' },
  { q: '¿Qué pasa después de que termina la consultoría?', a: 'Entrego documentación completa y 30 días de soporte posterior para resolver cualquier duda.' },
  { q: '¿Implementás sistemas para clínicas y consultorios?', a: 'Sí. Instalo y configuro sistemas médicos de código abierto, con historia clínica y agenda, y capacito al equipo. Los datos de los pacientes quedan en un equipo o servidor de la clínica, a su nombre y con copias de seguridad. Ya trabajé en la puesta en marcha del sistema de un sanatorio.' },
  { q: '¿Podés trabajar con sistemas antiguos?', a: 'Sí. Tengo experiencia con sistemas heredados, integraciones con ellos y migraciones controladas. Todo depende del caso.' },
];

export interface ImplSystem {
  title: string;
  desc: string;
  tech: string;
  icon: string;
}

export interface ResultMetric {
  value: string;
  label: string;
  icon: string;
  /** Proyectos que muestran este resultado. */
  examples: { label: string; id: string }[];
}

export const implSystems: readonly ImplSystem[] = [
  { title: 'Infraestructura', desc: 'Servidores y redes ordenados para crecer sin rehacer lo que ya funciona.', tech: 'Servidores, nube y redes', icon: 'heroicons:server-stack' },
  { title: 'Sistemas de gestión', desc: 'Elijo e implemento el sistema de gestión, de clientes o de soporte que mejor se adapta a tu empresa.', tech: 'ERP, CRM y mesa de ayuda', icon: 'heroicons:building-library' },
  { title: 'Integraciones', desc: 'Hago que los sistemas que ya usás se pasen información entre sí.', tech: 'APIs, webhooks y middleware', icon: 'heroicons:cpu-chip' },
  { title: 'Herramientas para el equipo', desc: 'Herramientas para documentar y colaborar que el equipo realmente usa.', tech: 'Documentación, colaboración y herramientas internas', icon: 'heroicons:users' },
];

export const results: readonly ResultMetric[] = [
  { value: '40%', label: 'menos tiempo de procesamiento en operaciones críticas', icon: 'heroicons:chart-bar', examples: [
    { label: 'Reportes que pasaron de horas a segundos', id: 'hpetersen-optimizacion-performance-ssrs' },
    { label: 'Modernización del reporting', id: 'hpetersen-modernizacion-reporting-financiero-operativo' },
  ] },
  { value: '100%', label: 'integración estable entre sistemas que no se comunicaban', icon: 'heroicons:arrow-path-rounded-square', examples: [
    { label: 'Base central para integrar sistemas', id: 'hpetersen-datawarehouse-interno-integraciones-corporativas' },
    { label: 'Integración con el fabricante', id: 'hpetersen-ecosistema-caterpillar-arquitectura-integraciones-data' },
  ] },
  { value: '+20h', label: 'semanales recuperadas con automatización de tareas repetitivas', icon: 'heroicons:clock', examples: [
    { label: 'Reportes contables automatizados', id: 'hpetersen-reporting-contable-financiero' },
  ] },
];
