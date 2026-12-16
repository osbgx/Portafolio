export interface NavLink {
  href: string;
  label: string;
}

export interface NavSection {
  type: 'link' | 'dropdown';
  label?: string;
  links?: NavLink[];
  href?: string;
}

export const mainNav: readonly NavSection[] = [
  { type: 'link', href: '/', label: 'Inicio' },
  {
    type: 'dropdown',
    label: 'Servicios',
    links: [
      { href: '/data', label: 'Data' },
      { href: '/consultoria', label: 'Consultoría' },
      { href: '/web', label: 'Web' },
      { href: '/movil', label: 'Móvil' },
    ],
  },
  { type: 'link', href: '/sobre-mi', label: 'Sobre mí' },
  { type: 'link', href: '/blog', label: 'Blog' },
  { type: 'link', href: '/proyectos', label: 'Proyectos' },
];

export const footerNav: readonly NavLink[] = [
  { href: '/', label: 'Inicio' },
  { href: '/data', label: 'Data' },
  { href: '/consultoria', label: 'Consultoría' },
  { href: '/web', label: 'Web' },
  { href: '/movil', label: 'Móvil' },
  { href: '/sobre-mi', label: 'Sobre mí' },
  { href: '/blog', label: 'Blog' },
  { href: '/proyectos', label: 'Proyectos' },
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/terminos', label: 'Términos' },
];
