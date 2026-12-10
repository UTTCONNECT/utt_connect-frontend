import { FormControl } from '@angular/forms';
import { institutionalEmailValidator } from './institutional-email.validator';

const validator = institutionalEmailValidator(['uttcampus.edu.mx', 'utt.edu.mx']);

describe('institutionalEmailValidator', () => {
  it('acepta correos de los dominios configurados', () => {
    expect(validator(new FormControl('alumno@uttcampus.edu.mx'))).toBeNull();
    expect(validator(new FormControl('DOCENTE@UTT.EDU.MX'))).toBeNull();
  });

  it('no valida un campo vacío para dejar actuar a required', () => {
    expect(validator(new FormControl(''))).toBeNull();
  });

  it('rechaza dominios ajenos con el detalle de los permitidos', () => {
    expect(validator(new FormControl('alguien@gmail.com'))).toEqual({
      institutionalEmail: {
        allowedDomains: ['uttcampus.edu.mx', 'utt.edu.mx'],
      },
    });
  });

  it('deja los formatos inválidos a Validators.email', () => {
    expect(validator(new FormControl('sin-arroba'))).toBeNull();
    expect(validator(new FormControl('@utt.edu.mx'))).toBeNull();
  });
});
