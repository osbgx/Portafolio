/// <reference types="astro/client" />

declare global {
  interface Window {
    /** Evita registrar dos veces el cierre del menú móvil con Escape. */
    __osb_headerEscape?: boolean;
    /** Evita inicializar dos veces las animaciones de aparición. */
    __osb_revealInit?: boolean;
  }
}

export {};
