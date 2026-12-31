// Productos y servicios de /otros-servicios: lo que no cubren Data, Consultoría, Web ni Móvil.
// Los precios están en guaraníes, con IVA incluido (ver Términos). Cambiar un número acá actualiza la tarjeta,
// el detalle y el mensaje de WhatsApp. Para sacar algo de la página: hidden: true. Los ocultos de ahora esperan un servidor.

export interface OfferOption {
  label: string;
  /** Sin precio: se cotiza por WhatsApp. */
  price?: number;
  /** Abono mensual, además del precio inicial. */
  monthly?: number;
  /** El precio mismo es mensual. */
  perMonth?: boolean;
  /** Se suma a otra opción: va al final y no cuenta para el «Desde» de la tarjeta. */
  extra?: boolean;
  desc?: string;
}

export interface FreeSheet {
  title: string;
  desc: string;
  /** Enlaces de Google Drive a la planilla vacía y a la versión con datos de ejemplo. */
  blank?: string;
  example?: string;
}

export interface Offer {
  id: string;
  title: string;
  category: string;
  /** Texto de la tarjeta. */
  desc: string;
  /** Lo que se recibe. */
  includes: string[];
  options: OfferOption[];
  /** Planillas gratis que se listan en el detalle. Solo aparecen las que tienen enlace. */
  freeSheets?: FreeSheet[];
  /** Aclaración que conviene leer antes de pedirlo. */
  note?: string;
  imageAlt: string;
  /** Ejemplos que se pueden abrir. */
  demos?: { href: string; label: string }[];
  /** Palabras que la gente puede buscar y no están en los textos. */
  keywords?: string;
  hidden?: boolean;
}

export const offers: readonly Offer[] = [
  {
    id: 'invitaciones', title: 'Invitaciones web', category: 'Eventos',
    desc: 'Para bodas, quince años, cumpleaños y bautismos. Cada familia recibe su enlace con su nombre y confirma por WhatsApp.',
    includes: ['Doce diseños para elegir y dos rondas de cambios', 'Dibujos únicos, también con ñandutí', 'En los diseños de noche, la luna que va a haber esa fecha', 'Mapa, calendario, programa y cuenta regresiva', 'Botón para copiar el alias de los regalos', 'Publicada hasta 60 días después del evento'],
    options: [
      { label: 'Invitación web', price: 180_000, desc: 'La página completa y la imagen para estados de WhatsApp e Instagram.' },
      { label: 'Invitación completa', price: 280_000, desc: 'Suma galería de fotos, música y un enlace con el nombre de cada familia.' },
      { label: 'Solo la imagen para estados', price: 60_000, extra: true, desc: 'Con los nombres, la fecha y el lugar, sin la página.' },
      { label: 'Lista de regalos', price: 70_000, extra: true, desc: 'Los invitados eligen qué regalar y nadie repite. Incluye un regalo compartido, como la luna de miel.' },
      { label: 'Entrega en 24 horas', price: 80_000, extra: true, desc: 'Se suma a cualquiera de las anteriores.' },
    ],
    imageAlt: 'Tres invitaciones en celulares, una boda con ñandutí, unos quince con la luna y un cumple con globos',
    demos: [
      { href: 'https://osbgx-dev.github.io/invitaciones-demo/boda/?f=Familia%20Ortiz&l=4', label: 'Ver una boda' },
      { href: 'https://osbgx-dev.github.io/invitaciones-demo/quince/?f=Familia%20Ortiz&l=4', label: 'Ver unos quince' },
      { href: 'https://osbgx-dev.github.io/invitaciones-demo/infantil/?f=Familia%20Ortiz&l=4', label: 'Ver un cumple infantil' },
    ],
    keywords: 'casamiento matrimonio 15 años fiesta infantil tarjeta digital lista de regalos',
  },
  {
    id: 'album', hidden: true, title: 'Álbum con las fotos de los invitados', category: 'Eventos',
    desc: 'Los invitados escanean un código y suben sus fotos, sin instalar nada. Quedan todas juntas para descargar.',
    includes: ['Cartel con el código QR para las mesas', 'Cada invitado puede borrar las suyas', 'PIN y aprobación previa, si los querés', 'Descarga de todas las fotos juntas', 'Se elimina a los 60 días del evento'],
    options: [
      { label: 'Con una invitación web', price: 100_000, desc: 'Se suma a cualquiera de las invitaciones web y se abre desde ahí.' },
      { label: 'Solo el álbum', price: 150_000 },
      { label: 'Álbum y pantalla en vivo', price: 200_000, desc: 'Las fotos aparecen en un televisor o proyector del salón mientras las suben.' },
    ],
    note: 'Hasta 1.000 fotos por evento, sin videos. El televisor o proyector y la conexión del salón no están incluidos.',
    imageAlt: 'Cartel de mesa con un código QR, junto al celular de un invitado que está por subir fotos',
    keywords: 'boda quince 15 años cumpleaños galería compartir proyector qr',
  },
  {
    id: 'invitaciones-para-salones', hidden: true, title: 'Invitaciones con tu marca', category: 'Eventos',
    desc: 'Para salones, fotógrafos y organizadores. Un panel para armar invitaciones web y ofrecerlas con tu nombre.',
    includes: ['Editor con todos los diseños', 'Tu nombre y tu enlace al pie', 'Lista de invitaciones con sus visitas', 'El precio a tus clientes lo ponés vos'],
    options: [
      { label: 'Hasta 5 por mes', price: 150_000, perMonth: true },
      { label: 'Hasta 15 por mes', price: 250_000, perMonth: true },
    ],
    imageAlt: 'Editor de invitaciones con las opciones de diseño y la vista en el celular',
    keywords: 'reventa revender salón de eventos fotógrafo wedding planner',
  },
  {
    id: 'planilla-a-medida', title: 'Planilla para tu negocio', category: 'Planillas de Excel',
    desc: 'Armo una planilla con tus productos, tus clientes y tu forma de trabajar.',
    includes: ['Una charla para entender cómo trabajás', 'La planilla con los cálculos y resúmenes que necesitás', 'La carga inicial de tus datos', 'Una explicación de cómo usarla'],
    options: [{ label: 'Planilla a medida' }],
    freeSheets: [
      { title: 'Cuotas y cobranzas', desc: 'Quién debe, cuánto y hace cuántos días, para negocios que venden a crédito.' },
      { title: 'Alquileres', desc: 'Cobros, gastos y contratos por renovar de cada inmueble.' },
      { title: 'Presupuesto de obra', desc: 'Materiales, mano de obra y una hoja para el cliente sin tus costos.' },
      { title: 'Stock y ventas', desc: 'Qué reponer, cuánto se vendió y cuánto se ganó.' },
      { title: 'Caja diaria', desc: 'Entradas, salidas y el arqueo del cierre.' },
      { title: 'Aguinaldo y liquidación', desc: 'Una estimación para cada empleado, a confirmar con un contador.' },
    ],
    note: 'El precio depende de lo que tenga que hacer la planilla. Contame qué necesitás y te paso un presupuesto.',
    imageAlt: 'Varias planillas de Excel abiertas, una al lado de la otra', keywords: 'personalizada excel google sheets hoja de cálculo control gratis plantilla crédito fiado inquilinos construcción inventario arqueo empleados',
  },
  {
    id: 'qr', title: 'Menú con QR para tu local', category: 'Para tu local',
    desc: 'La carta con precios, el wifi y los datos para transferir, cada uno en su QR. Los cambios los hacés vos, sin reimprimir.',
    includes: ['Carta con fotos, precios y platos agotados', 'Pedidos por WhatsApp con el número de mesa', 'QR del wifi y de los datos para transferir', 'Un QR por mesa, listo para imprimir', 'Cuánta gente escanea y a qué hora'],
    options: [
      { label: 'Un código', price: 150_000, monthly: 40_000 },
      { label: 'Menú', price: 350_000, monthly: 90_000, desc: 'Hasta 10 códigos y un menú con pedidos por WhatsApp.' },
      { label: 'Local completo', price: 600_000, monthly: 150_000, desc: 'Hasta 40 códigos, uno por mesa, y los cambios que pidas.' },
    ],
    note: 'Los códigos funcionan mientras el abono esté activo.',
    imageAlt: 'Tres carteles con QR, para conectarse al wifi, ver el menú y pagar por transferencia', keywords: 'carta digital restaurante bar mesas dinámico',
  },
  {
    id: 'carteles', title: 'Carteles para tu local', category: 'Para tu local',
    desc: 'Carteles con QR para que tus clientes te califiquen en Google, te sigan en Instagram o te escriban por WhatsApp.',
    includes: ['Cartel de reseñas con el QR de tu ficha de Google', 'Carteles para Instagram y WhatsApp', 'Seis estilos para elegir', 'En A4 y en 10 × 10 cm, para pegar en el mostrador'],
    options: [
      { label: 'En PDF', price: 80_000, desc: 'Los imprimís donde quieras.' },
      { label: 'Impresos y laminados', desc: 'Listos para pegar, con un laminado que aguanta el trapo húmedo. El precio depende de la cantidad.' },
    ],
    note: 'El QR de reseñas lleva directo a tu ficha de Google, así que funciona siempre, sin abonos.',
    imageAlt: 'Tres carteles con QR, para seguir en Instagram, calificar en Google y escribir por WhatsApp', keywords: 'afiche letrero imprimir adhesivo sticker reseñas google opiniones calificaciones',
  },
  {
    id: 'avisos', hidden: true, title: 'Avisos para que tus clientes vuelvan', category: 'Para tu negocio',
    desc: 'Cada mañana ves a quién le toca un servicio o se le vence algo, con el mensaje de WhatsApp ya escrito.',
    includes: ['Carga desde tu planilla de Excel', 'Por fecha o por kilómetros, según el modelo', 'Un correo cada mañana con la lista', 'Cuántos clientes volvieron gracias a un aviso', 'Conexión con tu sistema, si tenés uno'],
    options: [
      { label: 'Uso del sistema', price: 80_000, perMonth: true, desc: 'Con la primera carga de clientes incluida.' },
      { label: 'Conexión con tu sistema', price: 600_000, desc: 'Un pago único. El precio final depende del sistema.' },
    ],
    note: 'El mensaje lo enviás vos con un toque, desde tu WhatsApp. No son envíos masivos ni automáticos.',
    imageAlt: 'Lista del día de un taller, con cuatro clientes y un botón para avisarle a cada uno por WhatsApp',
    keywords: 'taller mecánico seguros extintores gestoría veterinaria vencimientos recordatorio mantenimiento aceite patente erp',
  },
  {
    id: 'woocommerce', title: 'WooCommerce para Paraguay', category: 'Para tu negocio',
    desc: 'Para tiendas en WordPress. Pide el RUC, muestra las ciudades de cada departamento y arma el pedido por WhatsApp.',
    includes: ['RUC con control del dígito verificador', 'Ciudades por departamento, con los códigos de SIFEN', 'Guaraníes sin decimales', 'Botón para enviar el pedido por WhatsApp'],
    options: [{ label: 'Instalado y probado en tu tienda', price: 350_000 }],
    note: 'Prepara los datos para facturar, pero no emite la factura electrónica. La lista de ciudades funciona en el checkout clásico; en el de bloques, la ciudad se escribe.',
    imageAlt: 'Formulario de compra con razón social, RUC, departamento y ciudad', keywords: 'wordpress tienda online plugin ruc guaraníes sifen',
  },
  {
    id: 'google', title: 'Tu negocio en los mapas', category: 'Google y correo',
    desc: 'Pongo tu negocio en Google Maps y en OpenStreetMap, con horario, fotos y cómo llegar, para que te encuentren desde cualquier app.',
    includes: ['Alta o recuperación de la ficha en Google Maps', 'Tu local en OpenStreetMap, el mapa que usan Bolt y otras apps', 'Categorías, horario, teléfono, sitio web y descripción', 'Fotos del local y de lo que vendés', 'Enlace para pedir reseñas, listo para compartir', 'La ficha queda a nombre de tu negocio'],
    options: [{ label: 'Puesta en marcha', price: 200_000 }, { label: 'Mantenimiento', price: 30_000, perMonth: true, desc: 'Opcional. Cambios de horario, fotos y datos cuando los necesites.' }],
    note: 'La verificación la decide Google, y nadie puede asegurar un lugar en los resultados. Google tampoco permite dar descuentos ni premios a cambio de reseñas.',
    imageAlt: 'Ficha de un negocio en Google Maps, con calificación, horario, botones para llegar y llamar, y fotos del local', keywords: 'google maps my business perfil de empresa reseñas ubicación mapa ficha openstreetmap osm bolt',
  },
  {
    id: 'correo', title: 'Correos que no lleguen a spam', category: 'Google y correo',
    desc: 'Si tus presupuestos o facturas caen en spam, reviso el dominio y configuro lo que piden Gmail y otros servicios.',
    includes: ['Configuración de SPF, DKIM y DMARC', 'Prueba con un envío real', 'Informe del antes y el después'],
    options: [{ label: 'Configuración', price: 350_000 }],
    note: 'Es para correos con dominio propio. La primera revisión no tiene costo.',
    imageAlt: 'Los tres controles de un correo, SPF, DKIM y DMARC, aprobados', keywords: 'email dominio no deseado',
  },
];

export const gs = (n: number) => `Gs. ${n.toLocaleString('es-PY').replace(/[\s,]/g, '.')}`;

export const optionPrice = (o: OfferOption) =>
  o.price === undefined ? 'A cotizar'
    : `${gs(o.price)}${o.perMonth ? ' por mes' : ''}${o.monthly ? `, más ${gs(o.monthly)} por mes` : ''}`;

/** Precio de la tarjeta: «Desde» si hay más de una opción. */
export const cardPrice = (o: Offer) => {
  const base = o.options.filter((x) => !x.extra);
  const min = base.reduce((a, b) => (b.price !== undefined && (a.price === undefined || b.price < a.price) && !(b.perMonth && !a.perMonth) ? b : a));
  return `${base.length > 1 ? 'Desde ' : ''}${optionPrice(min)}`;
};

export const offerMessage = (o: Offer, opt?: OfferOption) => {
  const price = opt ? optionPrice(opt) : cardPrice(o);
  return `Hola, me interesa «${o.title}»${opt && o.options.length > 1 ? `, opción «${opt.label}»` : ''}${price === 'A cotizar' ? '' : ` (${price})`}.`;
};
