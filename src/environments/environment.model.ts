/** Tipos compartidos por las configuraciones de entorno. */
export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId: string;
}

export interface AppEnvironment {
  production: boolean;
  /** URL base de la API NestJS, sin barra final. */
  apiUrl: string;
  /** Dominios institucionales aceptados, en minúsculas y sin @. */
  allowedEmailDomains: string[];
  /** Minutos de vigencia del enlace mágico (solo informativo en la UI). */
  magicLinkTtlMinutes: number;
  firebase: FirebaseWebConfig;
}
