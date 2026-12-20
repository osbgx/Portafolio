export interface ExpertiseCard {
  href: string;
  title: string;
  desc: string;
  accent: 'amber';
  icon: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  desc: string;
  icon: string;
  anim: string;
}

export const expertiseCards: readonly ExpertiseCard[] = [
  { href: '/data', title: 'Data Fullstack', desc: 'Arquitectura, integraciones, reportes, calidad y automatización. Todo el ciclo de vida del dato, de principio a fin.', accent: 'amber', icon: 'heroicons:server-stack' },
  { href: '/consultoria', title: 'Consultoría', desc: 'Relevamiento de sistemas, implementación de servicios internos e infraestructura, y automatización de procesos.', accent: 'amber', icon: 'heroicons:briefcase' },
  { href: '/web', title: 'Desarrollo Web', desc: 'Sitios y landing pages rápidos, que se ven bien en el celular y aparecen en Google. Con Astro, Tailwind y Vue.', accent: 'amber', icon: 'heroicons:code-bracket' },
  { href: '/movil', title: 'Desarrollo Móvil', desc: 'Apps para Android e iOS, nativas o multiplataforma, con React Native, Kotlin y Firebase.', accent: 'amber', icon: 'heroicons:device-phone-mobile' },
];

export const expertiseStyles: Record<string, Record<string, string>> = {
  amber: {
    card: 'bg-amber-500/5 border-amber-500/10 hover:border-amber-400/30',
    grad: 'from-amber-500/5',
    icon: 'bg-amber-500/10 border-amber-500/20',
    text: 'text-amber-300',
    hover: 'group-hover:text-amber-200',
    anim: 'icon-bracket',
  },
};

export const processSteps: readonly ProcessStep[] = [
  { step: '01', title: 'Analizar', desc: 'Relevo el problema, cómo se trabaja hoy y qué hace falta resolver. La tecnología es el medio, no el objetivo.', icon: 'heroicons:magnifying-glass', anim: 'icon-analyze' },
  { step: '02', title: 'Diseñar', desc: 'Diseño la solución a partir de las necesidades y restricciones reales, como los sistemas que ya existen, el presupuesto y quién la va a usar.', icon: 'heroicons:paint-brush', anim: 'icon-design' },
  { step: '03', title: 'Desarrollar', desc: 'Desarrollo, integro y valido por partes. Código que resuelve problemas sin convertirse en uno.', icon: 'heroicons:code-bracket', anim: 'icon-develop' },
  { step: '04', title: 'Desplegar', desc: 'Despliegue, servidor y documentación. Del desarrollo a producción. Porque el código por sí solo no resuelve nada.', icon: 'heroicons:rocket-launch', anim: 'icon-deploy' },
];
