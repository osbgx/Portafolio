// Stack tecnológico, agrupado por área de trabajo. Sin niveles ni porcentajes: cada tecnología
// figura porque se usó en proyectos, en el trabajo o en la universidad. Dentro de cada grupo,
// el orden va de lo más usado a lo menos usado.

export interface TechItem {
  name: string;
  icon: string;
  category: TechCategory;
}

export type TechCategory =
  | 'Datos y bases de datos'
  | 'BI y reporting'
  | 'Backend y desarrollo'
  | 'Frontend, web y móvil'
  | 'Infraestructura y DevOps'
  | 'Automatización e integración';

export const TECH_CATEGORIES: readonly TechCategory[] = [
  'Datos y bases de datos',
  'BI y reporting',
  'Backend y desarrollo',
  'Frontend, web y móvil',
  'Infraestructura y DevOps',
  'Automatización e integración',
];

export const techStack: readonly TechItem[] = [
  { name: 'SQL', icon: 'local:sql', category: 'Datos y bases de datos' },
  { name: 'SQL Server', icon: 'simple-icons:microsoftsqlserver', category: 'Datos y bases de datos' },
  { name: 'PostgreSQL', icon: 'simple-icons:postgresql', category: 'Datos y bases de datos' },
  { name: 'MySQL', icon: 'simple-icons:mysql', category: 'Datos y bases de datos' },
  { name: 'Oracle · PL/SQL', icon: 'simple-icons:oracle', category: 'Datos y bases de datos' },
  { name: 'SQLite', icon: 'simple-icons:sqlite', category: 'Datos y bases de datos' },
  { name: 'Snowflake', icon: 'simple-icons:snowflake', category: 'Datos y bases de datos' },
  { name: 'MongoDB', icon: 'simple-icons:mongodb', category: 'Datos y bases de datos' },

  { name: 'Power BI', icon: 'simple-icons:powerbi', category: 'BI y reporting' },
  { name: 'SSRS', icon: 'simple-icons:microsoftsqlserver', category: 'BI y reporting' },
  { name: 'Excel', icon: 'simple-icons:microsoftexcel', category: 'BI y reporting' },
  { name: 'Apache Superset', icon: 'simple-icons:apachesuperset', category: 'BI y reporting' },
  { name: 'Metabase', icon: 'simple-icons:metabase', category: 'BI y reporting' },
  { name: 'Tableau', icon: 'simple-icons:tableau', category: 'BI y reporting' },

  { name: 'C#', icon: 'simple-icons:csharp', category: 'Backend y desarrollo' },
  { name: '.NET', icon: 'simple-icons:dotnet', category: 'Backend y desarrollo' },
  { name: 'Python', icon: 'simple-icons:python', category: 'Backend y desarrollo' },
  { name: 'R', icon: 'simple-icons:r', category: 'Backend y desarrollo' },
  { name: 'JavaScript', icon: 'simple-icons:javascript', category: 'Backend y desarrollo' },
  { name: 'TypeScript', icon: 'simple-icons:typescript', category: 'Backend y desarrollo' },
  { name: 'FastAPI', icon: 'simple-icons:fastapi', category: 'Backend y desarrollo' },
  { name: 'Flask', icon: 'simple-icons:flask', category: 'Backend y desarrollo' },
  { name: 'Django', icon: 'simple-icons:django', category: 'Backend y desarrollo' },
  { name: 'Node.js', icon: 'simple-icons:nodedotjs', category: 'Backend y desarrollo' },
  { name: 'Express', icon: 'simple-icons:express', category: 'Backend y desarrollo' },
  { name: 'PHP', icon: 'simple-icons:php', category: 'Backend y desarrollo' },
  { name: 'Java', icon: 'simple-icons:openjdk', category: 'Backend y desarrollo' },
  { name: 'C', icon: 'simple-icons:c', category: 'Backend y desarrollo' },
  { name: 'C++', icon: 'simple-icons:cplusplus', category: 'Backend y desarrollo' },
  { name: 'Pytest', icon: 'simple-icons:pytest', category: 'Backend y desarrollo' },

  { name: 'HTML5', icon: 'simple-icons:html5', category: 'Frontend, web y móvil' },
  { name: 'CSS3', icon: 'simple-icons:css3', category: 'Frontend, web y móvil' },
  { name: 'Astro', icon: 'simple-icons:astro', category: 'Frontend, web y móvil' },
  { name: 'Tailwind', icon: 'simple-icons:tailwindcss', category: 'Frontend, web y móvil' },
  { name: 'Vue.js', icon: 'simple-icons:vuedotjs', category: 'Frontend, web y móvil' },
  { name: 'Nuxt.js', icon: 'simple-icons:nuxtdotjs', category: 'Frontend, web y móvil' },
  { name: 'React', icon: 'simple-icons:react', category: 'Frontend, web y móvil' },
  { name: 'Next.js', icon: 'simple-icons:nextdotjs', category: 'Frontend, web y móvil' },
  { name: 'Bootstrap', icon: 'simple-icons:bootstrap', category: 'Frontend, web y móvil' },
  { name: 'Vite', icon: 'simple-icons:vite', category: 'Frontend, web y móvil' },
  { name: 'Jest', icon: 'simple-icons:jest', category: 'Frontend, web y móvil' },
  { name: 'Figma', icon: 'simple-icons:figma', category: 'Frontend, web y móvil' },
  { name: 'React Native', icon: 'simple-icons:react', category: 'Frontend, web y móvil' },
  { name: 'Kotlin', icon: 'simple-icons:kotlin', category: 'Frontend, web y móvil' },
  { name: 'Firebase', icon: 'simple-icons:firebase', category: 'Frontend, web y móvil' },

  { name: 'Linux', icon: 'simple-icons:linux', category: 'Infraestructura y DevOps' },
  { name: 'Ubuntu Server', icon: 'simple-icons:ubuntu', category: 'Infraestructura y DevOps' },
  { name: 'Docker', icon: 'simple-icons:docker', category: 'Infraestructura y DevOps' },
  { name: 'Nginx', icon: 'simple-icons:nginx', category: 'Infraestructura y DevOps' },
  { name: 'SSL/TLS', icon: 'heroicons:lock-closed', category: 'Infraestructura y DevOps' },
  { name: 'Active Directory', icon: 'simple-icons:windows', category: 'Infraestructura y DevOps' },
  { name: 'Git', icon: 'simple-icons:git', category: 'Infraestructura y DevOps' },
  { name: 'GitHub', icon: 'simple-icons:github', category: 'Infraestructura y DevOps' },
  { name: 'GitHub Actions', icon: 'simple-icons:githubactions', category: 'Infraestructura y DevOps' },
  { name: 'Bash', icon: 'simple-icons:gnubash', category: 'Infraestructura y DevOps' },
  { name: 'PowerShell', icon: 'simple-icons:powershell', category: 'Infraestructura y DevOps' },

  { name: 'Power Automate', icon: 'simple-icons:powerautomate', category: 'Automatización e integración' },
  { name: 'Power Apps', icon: 'simple-icons:powerapps', category: 'Automatización e integración' },
  { name: 'SharePoint', icon: 'simple-icons:microsoftsharepoint', category: 'Automatización e integración' },
  { name: 'Playwright', icon: 'simple-icons:playwright', category: 'Automatización e integración' },
  { name: 'Postman', icon: 'simple-icons:postman', category: 'Automatización e integración' },
];
