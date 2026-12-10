import type { AppEnvironment } from './environment.model';

/**
 * Configuración base (producción).
 *
 * `firebase` debe completarse con las credenciales web del mismo proyecto de
 * Firebase que usa el backend (Configuración del proyecto > Tus apps > SDK de
 * JavaScript). No son secretos, pero cada entorno usa su propio proyecto.
 *
 * Para desarrollo se sobrescribe con `environment.development.ts` mediante
 * `fileReplacements` en `angular.json`.
 */
export type { AppEnvironment, FirebaseWebConfig } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  apiUrl: 'https://api.uttconnect.mx',
  allowedEmailDomains: ['uttcampus.edu.mx', 'utt.edu.mx'],
  magicLinkTtlMinutes: 15,
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
    messagingSenderId: '',
  },
};
