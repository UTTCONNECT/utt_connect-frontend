import { FormControl } from '@angular/forms';
import { institutionalEmailValidator } from './institutional-email.validator';

describe('institutionalEmailValidator', () => {
  it('acepta correos de los dominios institucionales', () => {
    expect(institutionalEmailValidator(new FormControl('alumno@utt.edu.mx'))).toBeNull();
    expect(institutionalEmailValidator(new FormControl('docente@uttcampus.edu.mx'))).toBeNull();
    expect(institutionalEmailValidator(new FormControl('alumno@gmail.com'))).toBeNull();
  });

  it('acepta correos @gmail.com', () => {
    expect(institutionalEmailValidator(new FormControl('alumno@gmail.com'))).toBeNull();
  });

  it('rechaza correos de otros dominios', () => {
    expect(institutionalEmailValidator(new FormControl('alumno@hotmail.com'))).toEqual({
      institutionalEmail: true,
    });
  });

  it('no marca error cuando el campo está vacío', () => {
    expect(institutionalEmailValidator(new FormControl(''))).toBeNull();
  });
});
