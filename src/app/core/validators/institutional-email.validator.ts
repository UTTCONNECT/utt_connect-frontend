import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const INSTITUTIONAL_EMAIL = /^[^@\s]+@(utt\.edu\.mx|uttcampus\.edu\.mx)$/i;

export const institutionalEmailValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }

  return INSTITUTIONAL_EMAIL.test(value.trim()) ? null : { institutionalEmail: true };
};
