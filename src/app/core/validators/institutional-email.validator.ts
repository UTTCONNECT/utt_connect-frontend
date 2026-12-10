import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  getEmailDomain,
  isInstitutionalEmail,
  normalizeDomain,
  normalizeEmail,
} from '../utils/email-domain.util';

/**
 * Valida que el correo pertenezca a uno de los dominios institucionales.
 * Devuelve `{ institutionalEmail: { allowedDomains } }` cuando no cumple.
 */
export function institutionalEmailValidator(allowedDomains: readonly string[]): ValidatorFn {
  const normalized = allowedDomains
    .map((domain) => normalizeDomain(domain))
    .filter((domain) => domain.length > 0);

  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value : '';
    if (value.trim().length === 0) {
      return null;
    }

    const email = normalizeEmail(value);
    const atIndex = email.lastIndexOf('@');
    const hasDomain = atIndex > 0 && atIndex < email.length - 1;
    if (!hasDomain) {
      return null;
    }

    const domain = getEmailDomain(email);
    if (normalized.includes(domain) && isInstitutionalEmail(email, normalized)) {
      return null;
    }

    return {
      institutionalEmail: {
        allowedDomains: normalized,
      },
    };
  };
}
