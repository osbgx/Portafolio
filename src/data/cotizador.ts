// Precios del cotizador web, en guaraníes.
// Todo lo que muestra el cotizador de /web (sección #cotizar) sale de este archivo: cambiar un número acá actualiza
// el formulario, el total y el PDF. Los montos son estimativos; el precio final se confirma
// después de hablar con el cliente.

export interface SiteType {
  id: string;
  label: string;
  desc: string;
  price: number;
  includes: string[];
  /** Funciones que ya vienen incluidas en este tipo de sitio. */
  includedFeatures: string[];
  unit: { label: string; singular: string; included: number; max: number; price: number; step: number; help: string };
  days: number;
}

export interface Feature {
  id: string;
  label: string;
  desc: string;
  price: number;
  days: number;
}

export interface Choice {
  id: string;
  label: string;
  /** Nombre del concepto en el resumen y en el PDF. */
  short?: string;
  desc: string;
  /** Un monto fijo, o uno distinto según el tipo de sitio (por id). */
  price: number | Record<string, number>;
}

/** Lo que traen todos los sitios sin costo extra. */
export const includedForAll = [
  'Botón de WhatsApp',
  'Formulario de contacto',
  'Mapa y horarios',
  'Enlaces a tus redes sociales',
  'Se ve bien en celular y computadora',
  'Preparado para aparecer en Google',
];

export const siteTypes: SiteType[] = [
  {
    id: 'landing',
    label: 'Landing page',
    desc: 'Una sola página para presentar tu negocio, un producto o un servicio.',
    price: 500_000,
    includes: ['Una página con 5 secciones'],
    includedFeatures: [],
    unit: { label: 'Secciones', singular: 'sección', included: 5, max: 12, price: 50_000, step: 1, help: 'Por ejemplo: inicio, servicios, sobre nosotros, opiniones, contacto.' },
    days: 5,
  },
  {
    id: 'institucional',
    label: 'Sitio de varias páginas',
    desc: 'Para empresas, estudios o instituciones que necesitan contar más cosas.',
    price: 1_000_000,
    includes: ['Hasta 5 páginas', 'Menú para moverse entre páginas'],
    includedFeatures: [],
    unit: { label: 'Páginas', singular: 'página', included: 5, max: 20, price: 100_000, step: 1, help: 'Por ejemplo: inicio, nosotros, servicios, novedades, contacto.' },
    days: 10,
  },
  {
    id: 'catalogo',
    label: 'Catálogo de productos',
    desc: 'Mostrá tus productos con fotos y precios, y recibí los pedidos por WhatsApp.',
    price: 1_500_000,
    includes: ['Hasta 30 productos', 'Pedido por WhatsApp desde cada producto', 'Filtros por categoría'],
    includedFeatures: [],
    unit: { label: 'Productos', singular: 'producto', included: 30, max: 200, price: 5_000, step: 10, help: 'Podés cargar más productos después; esto es para la primera carga.' },
    days: 14,
  },
];

export const features: Feature[] = [
  { id: 'galeria', label: 'Galería de fotos', desc: 'Para mostrar trabajos, el local o eventos.', price: 100_000, days: 1 },
  { id: 'animaciones', label: 'Animaciones y efectos', desc: 'Movimiento al bajar por la página para que se sienta viva.', price: 200_000, days: 2 },
  { id: 'blog', label: 'Noticias o blog', desc: 'Publicás novedades vos mismo, sin depender de nadie.', price: 450_000, days: 3 },
  { id: 'buscador', label: 'Buscador dentro del sitio', desc: 'Útil cuando hay mucho contenido.', price: 200_000, days: 1 },
  { id: 'boletin', label: 'Suscripción por correo', desc: 'La gente deja su correo y le avisás de las novedades.', price: 400_000, days: 2 },
  { id: 'estadisticas', label: 'Estadísticas de visitas', desc: 'Sabés cuánta gente entra y qué mira.', price: 80_000, days: 0 },
  { id: 'idioma', label: 'Segundo idioma', desc: 'Por ejemplo, español e inglés.', price: 350_000, days: 2 },
];

export const textOptions: Choice[] = [
  { id: 'propios', label: 'Ya tengo los textos', desc: 'Me los pasás y los acomodo.', price: 0 },
  { id: 'ayuda', label: 'Necesito ayuda con los textos', short: 'Redacción de textos', desc: 'Los escribo a partir de una charla con vos.', price: { landing: 150_000, institucional: 300_000, catalogo: 200_000 } },
];

export const imageOptions: Choice[] = [
  { id: 'propias', label: 'Tengo fotos propias', desc: 'Del local, el equipo o los productos.', price: 0 },
  { id: 'banco', label: 'Usar fotos de bancos de imágenes', short: 'Fotos de bancos de imágenes', desc: 'Elijo fotos de uso libre que combinen con tu marca.', price: 80_000 },
];

export const hostingOptions: Choice[] = [
  { id: 'tengo', label: 'Ya tengo hosting y dominio', desc: 'Lo publico donde ya lo tenés.', price: 0 },
  { id: 'ayuda', label: 'Necesito que me ayudes a contratarlo', short: 'Contratación y configuración del hosting', desc: 'Te recomiendo uno, lo configuro y publico el sitio. El costo anual del hosting y del dominio lo pagás aparte.', price: 150_000 },
];

export const timingOptions: Choice[] = [
  { id: 'normal', label: 'Plazo normal', desc: 'Según el tamaño del sitio.', price: 0 },
  { id: 'urgente', label: 'Lo necesito urgente', desc: 'Le doy prioridad y se entrega en la mitad del tiempo.', price: 0 },
];

/** Recargo por urgencia, sobre el subtotal. */
export const urgentSurcharge = 0.2;

export const maintenance = { label: 'Mantenimiento mensual', desc: 'Cambios chicos, actualizaciones y copias de seguridad.', price: 100_000 };

export const quoteNotes = [
  'Forma de pago: 50 % al confirmar el trabajo y 50 % al publicar el sitio.',
  'Este es un estimativo. El precio final se confirma después de una reunión.',
  'No incluye el costo del hosting ni del dominio.',
  'Validez: 15 días desde la fecha de emisión.',
];

export const faqs = [
  {
    q: '¿Qué son el hosting y el dominio?',
    a: 'El dominio es la dirección de tu sitio (por ejemplo, tunegocio.com.py) y el hosting es el lugar donde se guarda para que cualquiera lo pueda abrir. Se pagan una vez por año a la empresa que los ofrece, quedan a tu nombre y no están incluidos en la cotización. Si no los tenés, te recomiendo opciones y te ayudo a contratarlos.',
  },
  {
    q: '¿Cómo se paga?',
    a: 'La mitad al confirmar el trabajo y la otra mitad cuando el sitio está publicado y funcionando.',
  },
  {
    q: '¿Qué necesito tener listo para empezar?',
    a: 'Tu logo, los textos y las fotos que quieras usar, y los datos de contacto (WhatsApp, correo, dirección, horarios y redes). Si te falta algo, en el cotizador podés pedir ayuda con los textos o usar fotos de bancos de imágenes.',
  },
  {
    q: '¿Voy a poder cambiar cosas yo mismo?',
    a: 'Si elegís noticias o blog, publicás novedades vos mismo sin depender de nadie. Para otros cambios podés contratar el mantenimiento mensual, o pedirme cambios puntuales cuando los necesites.',
  },
  {
    q: '¿Cuánto tarda en aparecer en Google?',
    a: 'Dejo el sitio preparado y aviso a Google que existe apenas se publica. Suele aparecer en los resultados en unos días o semanas; estar más arriba depende también del contenido y de la competencia.',
  },
  {
    q: '¿El sitio es mío?',
    a: 'Sí. El sitio, los textos y las imágenes que me pases son tuyos, y el hosting y el dominio quedan a tu nombre.',
  },
  {
    q: '¿Y si necesito algo que no está en la lista?',
    a: 'Escribime por WhatsApp y lo vemos. Hago también paneles de datos, integraciones con otros sistemas y automatizaciones.',
  },
];
