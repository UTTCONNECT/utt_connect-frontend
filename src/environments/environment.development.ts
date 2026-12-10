import type { AppEnvironment } from './environment.model';

/**
 * Configuración de desarrollo local.
 *
 * `npm start` (y `ng build --configuration development`) usa este archivo.
 * Completar `firebase` con las credenciales web del proyecto de Firebase de
 * desarrollo para poder completar el enlace mágico.
 */
export const environment: AppEnvironment = {
  production: false,
  apiUrl: 'http://localhost:3000',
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
