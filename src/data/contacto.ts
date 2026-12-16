// Motivos del formulario de contacto. Cada página de servicio enlaza a /contacto?motivo=<id>
// para que el motivo llegue elegido.

export interface ContactReason {
  id: string;
  label: string;
  group: 'negocio' | 'it';
  icon: string;
  /** Asunto que llega por correo. */
  subject: string;
  /** Ayuda que aparece al elegirlo. */
  hint: string;
  placeholder: string;
  /** Etiqueta del campo de empresa para este motivo. */
  companyLabel: string;
}

export const contactReasons: readonly ContactReason[] = [
  {
    id: 'web', label: 'Un sitio web', group: 'negocio', icon: 'heroicons:globe-alt', subject: 'Sitio web',
    hint: 'Contame de tu negocio y qué querés que tenga el sitio. Si usaste el cotizador, mencioná el total.',
    placeholder: 'Tengo una clínica y necesito un sitio con turnos por WhatsApp…', companyLabel: 'Negocio o empresa',
  },
  {
    id: 'app', label: 'Una app', group: 'negocio', icon: 'heroicons:device-phone-mobile', subject: 'App',
    hint: 'Contame qué tarea querés resolver con la app y quiénes la usarían.',
    placeholder: 'Mis técnicos cargan las órdenes en papel y quiero que lo hagan desde el celular…', companyLabel: 'Negocio o empresa',
  },
  {
    id: 'datos', label: 'Datos o reportes', group: 'negocio', icon: 'heroicons:chart-bar', subject: 'Datos y reportes',
    hint: 'Contame qué reportes usan hoy, de dónde salen los datos y qué te gustaría ver.',
    placeholder: 'Armamos los reportes de ventas a mano en Excel todos los meses…', companyLabel: 'Empresa',
  },
  {
    id: 'consultoria', label: 'Consultoría', group: 'negocio', icon: 'heroicons:light-bulb', subject: 'Consultoría',
    hint: 'Contame qué sistemas usan, dónde se traba el trabajo y qué querés lograr. Si hiciste el autodiagnóstico, podés pegar el resultado.',
    placeholder: 'Usamos tres sistemas que no se hablan entre sí y cargamos todo dos veces…', companyLabel: 'Empresa',
  },
  {
    id: 'trabajo', label: 'Una oportunidad laboral', group: 'it', icon: 'heroicons:briefcase', subject: 'Oportunidad laboral',
    hint: 'Contame el puesto, la modalidad y el stack. Mi CV está en el botón de abajo.',
    placeholder: 'Buscamos un desarrollador backend con .NET y Oracle, modalidad híbrida…', companyLabel: 'Empresa o consultora',
  },
  {
    id: 'colaboracion', label: 'Colaborar en un proyecto', group: 'it', icon: 'heroicons:user-group', subject: 'Colaboración',
    hint: 'Contame de qué se trata el proyecto y qué parte te gustaría que tome.',
    placeholder: 'Estoy armando un producto y necesito a alguien para la parte de datos…', companyLabel: 'Empresa o proyecto',
  },
  {
    id: 'otro', label: 'Otra cosa', group: 'it', icon: 'heroicons:chat-bubble-left-right', subject: 'Consulta',
    hint: 'Contame en qué te puedo ayudar.',
    placeholder: 'Contame qué tenés en mente…', companyLabel: 'Empresa (opcional)',
  },
];

export const contactHref = (base: string, motivo: string) => `${base}?motivo=${motivo}`;
