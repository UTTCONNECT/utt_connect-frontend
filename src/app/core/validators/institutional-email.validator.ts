import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const ALLOWED_EMAIL = /^[^@\s]+@(utt\.edu\.mx|uttcampus\.edu\.mx|gmail\.com)$/i;

export const institutionalEmailValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }

  return ALLOWED_EMAIL.test(value.trim()) ? null : { institutionalEmail: true };
};
