export interface ServiceItem {
  title: string;
  /** Beneficio, para quien no es técnico. */
  desc: string;
  /** Cómo, para reclutadores y gente de IT. */
  tech: string;
  icon: string;
}

export interface PipelineStep {
  step: string;
  title: string;
  desc: string;
  tech: string;
  icon: string;
}

export interface Metric {
  value: string;
  label: string;
  icon: string;
}

// Solo servicios respaldados por proyectos publicados.
export const services: readonly ServiceItem[] = [
  { title: 'Arquitectura y data warehouse', desc: 'Toda la información de la empresa en un solo lugar, ordenada y lista para consultar.', tech: 'Modelado dimensional, data warehouse y estrategia de datos', icon: 'server-stack' },
  { title: 'Integraciones entre sistemas', desc: 'Tus sistemas se pasan los datos solos, sin copiar y pegar entre planillas.', tech: 'ETL/ELT con SQL y Python, APIs e interfaces corporativas', icon: 'arrows-right-left' },
  { title: 'Reportes y dashboards', desc: 'Reportes que salen solos y con los mismos números para todas las áreas.', tech: 'Power BI, SSRS, Superset y Metabase', icon: 'chart-bar-square' },
  { title: 'Optimización de consultas', desc: 'Reportes que tardaban horas o días, listos en segundos.', tech: 'Tuning de SQL Server y Oracle, índices y reescritura de consultas', icon: 'bolt' },
  { title: 'Calidad y gobierno de datos', desc: 'Se sabe de dónde sale cada número, quién lo puede ver y que está bien.', tech: 'Validaciones, catálogo de datos, permisos y data governance', icon: 'check-circle' },
  { title: 'Automatización de procesos de datos', desc: 'Cargas y cierres que corren solos, con aviso si algo falla.', tech: 'Orquestación con n8n, tareas programadas y monitoreo de pipelines', icon: 'cog-6-tooth' },
];

export const pipelineSteps: readonly PipelineStep[] = [
  { step: '01', title: 'Fuentes de datos', desc: 'Junto la información de donde esté: sistemas, planillas, archivos o servicios externos.', tech: 'Bases de datos, archivos planos y APIs', icon: 'circle-stack' },
  { step: '02', title: 'Procesamiento', desc: 'La limpio, la valido y la dejo con un mismo criterio para toda la empresa.', tech: 'Pipelines automatizados con SQL y Python', icon: 'arrow-path' },
  { step: '03', title: 'Almacenamiento', desc: 'La guardo ordenada en un solo lugar, lista para consultar rápido.', tech: 'Data warehouse optimizado para consultas analíticas', icon: 'server' },
  { step: '04', title: 'Consumo', desc: 'Los datos llegan a quien los necesita, cuando los necesita.', tech: 'Dashboards, reportes automáticos e integraciones', icon: 'chart-bar-square' },
];

export const metrics: readonly Metric[] = [
  { value: '300+', label: 'reportes financieros, contables y operativos creados desde cero', icon: 'document-text' },
  { value: '50+', label: 'reportes heredados reconstruidos y optimizados', icon: 'arrow-path' },
  { value: '< 2 s', label: 'consultas que antes tardaban entre 12 horas y 2 días', icon: 'clock' },
];
