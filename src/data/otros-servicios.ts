// Productos y servicios de /otros-servicios: lo que no cubren Data, Consultoría, Web ni Móvil.
// Los precios están en guaraníes, con IVA incluido (ver Términos). Cambiar un número acá actualiza la tarjeta,
// el detalle y el mensaje de WhatsApp. Para sacar algo de la página: hidden: true. Los ocultos de ahora esperan un servidor.

export interface OfferOption {
  label: string;
  price: number;
  /** Abono mensual, además del precio inicial. */
  monthly?: number;
  /** El precio mismo es mensual. */
  perMonth?: boolean;
  desc?: string;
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
  /** Aclaración que conviene leer antes de pedirlo. */
  note?: string;
  imageAlt: string;
  /** Ejemplo que se puede abrir. */
  demo?: { href: string; label: string };
  /** Palabras que la gente puede buscar y no están en los textos. */
  keywords?: string;
  hidden?: boolean;
}

const excel = 'Se abre con Excel en computadora. Es un pago único, no una suscripción.';

export const offers: readonly Offer[] = [
  {
    id: 'invitaciones', title: 'Invitaciones web', category: 'Eventos',
    desc: 'Para bodas, quince años, cumpleaños y bautismos. Se abre desde un enlace y los invitados confirman por WhatsApp.',
    includes: ['Diseño a elección, con tus colores', 'Mapa, calendario, programa y cuenta regresiva', 'Confirmación por WhatsApp', 'Publicada hasta 60 días después del evento'],
    options: [
      { label: 'Imagen para estados', price: 60_000, desc: 'Con los nombres, la fecha y el lugar, para WhatsApp e Instagram.' },
      { label: 'Invitación web', price: 180_000, desc: 'La página completa y también la imagen para estados.' },
      { label: 'Invitación completa', price: 280_000, desc: 'Suma galería de fotos, música y un enlace con el nombre de cada familia.' },
    ],
    imageAlt: 'Tres diseños de invitación: flores para una boda, noche con luna para unos quince y globos para un cumpleaños',
    demo: { href: '/demos/invitacion/index.html', label: 'Ver una invitación de ejemplo' },
    keywords: 'casamiento matrimonio 15 años fiesta infantil tarjeta digital',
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
    id: 'planilla-cuotas', title: 'Cuotas y cobranzas', category: 'Planillas de Excel',
    desc: 'Para negocios que venden a crédito propio. Muestra quién debe, cuánto y hace cuántos días.',
    includes: ['Saldo y atraso de cada cliente', 'Recordatorio de WhatsApp ya escrito', 'Atrasos ordenados por antigüedad'],
    options: [{ label: 'Planilla', price: 60_000 }], note: excel,
    imageAlt: 'Resumen de cobranzas con el total por cobrar y lo atrasado', keywords: 'crédito deudores morosos fiado',
  },
  {
    id: 'planilla-alquileres', title: 'Alquileres', category: 'Planillas de Excel',
    desc: 'Para propietarios y administradores. Muestra quién debe, qué contrato vence y cuánto queda por mes.',
    includes: ['Contratos, cobros y gastos de cada inmueble', 'Aviso de contratos por renovar', 'Recordatorio de WhatsApp ya escrito'],
    options: [{ label: 'Planilla', price: 60_000 }], note: excel,
    imageAlt: 'Resumen de alquileres con lo cobrado, lo pendiente y los contratos', keywords: 'inquilinos inmobiliaria departamentos',
  },
  {
    id: 'planilla-obra', title: 'Presupuesto de obra', category: 'Planillas de Excel',
    desc: 'Para constructores y oficios. Calcula el precio y arma una hoja lista para entregar al cliente.',
    includes: ['Materiales y mano de obra por rubro', 'Imprevistos, ganancia e IVA', 'Hoja para el cliente, sin mostrar tus costos'],
    options: [{ label: 'Planilla', price: 60_000 }], note: excel,
    imageAlt: 'Presupuesto para el cliente, con los rubros y el total con IVA', keywords: 'construcción albañil electricista cotización',
  },
  {
    id: 'planilla-stock', title: 'Stock y ventas', category: 'Planillas de Excel',
    desc: 'Para almacenes y tiendas. Avisa qué reponer y calcula cuánto se vendió y cuánto se ganó.',
    includes: ['Entradas, salidas y ajustes', 'Aviso de productos por reponer', 'Margen y los cinco más vendidos del mes'],
    options: [{ label: 'Planilla', price: 50_000 }], note: excel,
    imageAlt: 'Resumen de ventas del mes, con la ganancia y los productos más vendidos', keywords: 'inventario despensa productos',
  },
  {
    id: 'planilla-caja', title: 'Caja diaria', category: 'Planillas de Excel',
    desc: 'Para cualquier negocio con caja. Registra entradas y salidas, y avisa si falta plata al cierre.',
    includes: ['Ingresos y egresos por categoría', 'Efectivo, transferencia, tarjeta y billetera', 'Arqueo con la diferencia del día'],
    options: [{ label: 'Planilla', price: 40_000 }], note: excel,
    imageAlt: 'Resumen de caja del mes, con ingresos, egresos y resultado', keywords: 'arqueo gastos ingresos',
  },
  {
    id: 'planilla-aguinaldo', title: 'Aguinaldo y liquidación', category: 'Planillas de Excel',
    desc: 'Para quien tiene empleados. Calcula el aguinaldo de cada persona y estima una liquidación.',
    includes: ['Sueldos del año, mes por mes', 'Aguinaldo de cada persona', 'Estimación de la liquidación'],
    options: [{ label: 'Planilla', price: 40_000 }], note: `Es una estimación: conviene confirmarla con un contador. ${excel}`,
    imageAlt: 'Liquidación estimada, con el aguinaldo, las vacaciones y el total', keywords: 'salarios empleados despido',
  },
  {
    id: 'planillas-pack', title: 'Las seis planillas', category: 'Planillas de Excel',
    desc: 'Cuotas, alquileres, obra, stock, caja y aguinaldo, en un solo pago.',
    includes: ['Las seis planillas vacías, listas para usar', 'Una versión de cada una con datos de ejemplo', 'Instrucciones en la primera hoja'],
    options: [{ label: 'Las seis', price: 180_000 }], note: excel,
    imageAlt: 'Las seis planillas de Excel, una al lado de la otra', keywords: 'pack combo',
  },
  {
    id: 'qr', hidden: true, title: 'Códigos QR que se actualizan', category: 'Para tu local',
    desc: 'Lo imprimís una vez y cambiás a dónde lleva cuando quieras: el menú, WhatsApp, las reseñas o el wifi.',
    includes: ['Panel para cambiar destinos y precios', 'Destinos distintos según el día y la hora', 'Cuánta gente lo escanea y a qué hora', 'Códigos listos para imprimir'],
    options: [
      { label: 'Un código', price: 150_000, monthly: 40_000 },
      { label: 'Menú', price: 350_000, monthly: 90_000, desc: 'Hasta 10 códigos y un menú con pedidos por WhatsApp.' },
      { label: 'Local completo', price: 600_000, monthly: 150_000, desc: 'Hasta 40 códigos, uno por mesa, y los cambios que pidas.' },
    ],
    note: 'Los códigos funcionan mientras el abono esté activo.',
    imageAlt: 'Menú de una lomitería abierto en el celular, junto al panel del código QR', keywords: 'carta digital restaurante bar mesas dinámico',
  },
  {
    id: 'carteles', title: 'Carteles para tu local', category: 'Para tu local',
    desc: 'Horarios, wifi con QR, datos para transferencias, reseñas y precios, todos con el mismo diseño.',
    includes: ['Hasta cinco carteles en PDF', 'Seis estilos, con los colores del negocio', 'Tamaño A4, para imprimir donde quieras'],
    options: [{ label: 'El paquete', price: 80_000 }], note: 'La impresión no está incluida.',
    imageAlt: 'Tres carteles del mismo negocio: horario, wifi con código QR y pagos por transferencia', keywords: 'afiche letrero imprimir',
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
    id: 'google', title: 'Tu negocio en Google Maps', category: 'Google y correo',
    desc: 'La ficha completa, con horario, fotos y descripción, más un cartel para que tus clientes dejen reseñas.',
    includes: ['Alta o recuperación de la ficha', 'Datos, categorías, descripción y fotos', 'Cartel con QR para pedir reseñas', 'La ficha queda a nombre de tu negocio'],
    options: [{ label: 'Puesta en marcha', price: 350_000 }, { label: 'Cuidado mensual', price: 120_000, perMonth: true, desc: 'Opcional, con novedades, reseñas y un informe.' }],
    note: 'La verificación la decide Google, y nadie puede asegurar un lugar en los resultados.',
    imageAlt: 'Cartel con código QR para que los clientes dejen una reseña en Google', keywords: 'google my business perfil de empresa reseñas ubicación',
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
  `${gs(o.price)}${o.perMonth ? ' por mes' : ''}${o.monthly ? `, más ${gs(o.monthly)} por mes` : ''}`;

/** Precio de la tarjeta: «Desde» si hay más de una opción. */
export const cardPrice = (o: Offer) => {
  const min = o.options.reduce((a, b) => (b.price < a.price && !(b.perMonth && !a.perMonth) ? b : a));
  return `${o.options.length > 1 ? 'Desde ' : ''}${optionPrice(min)}`;
};

export const offerMessage = (o: Offer, opt?: OfferOption) =>
  `Hola, me interesa «${o.title}»${opt && o.options.length > 1 ? `, opción «${opt.label}»` : ''} (${opt ? optionPrice(opt) : cardPrice(o)}).`;
