import {
  describeAllowedEmailDomains,
  getEmailDomain,
  isInstitutionalEmail,
  normalizeDomain,
  normalizeEmail,
} from './email-domain.util';

describe('email-domain.util', () => {
  it('normaliza el correo con espacios y mayúsculas', () => {
    expect(normalizeEmail('  Alumno@UTTCampus.edu.mx ')).toBe('alumno@uttcampus.edu.mx');
  });

  it('obtiene el dominio del correo', () => {
    expect(getEmailDomain('docente@utt.edu.mx')).toBe('utt.edu.mx');
    expect(getEmailDomain('sin-arroba')).toBe('');
  });

  it('normaliza dominios con @ inicial', () => {
    expect(normalizeDomain(' @UTT.edu.mx ')).toBe('utt.edu.mx');
  });

  it('acepta los dominios institucionales configurados', () => {
    const domains = ['uttcampus.edu.mx', 'utt.edu.mx'];
    expect(isInstitutionalEmail('alumno@uttcampus.edu.mx', domains)).toBe(true);
    expect(isInstitutionalEmail('DOCENTE@UTT.EDU.MX', domains)).toBe(true);
  });

  it('rechaza dominios ajenos y correos inválidos', () => {
    const domains = ['uttcampus.edu.mx', 'utt.edu.mx'];
    expect(isInstitutionalEmail('alguien@gmail.com', domains)).toBe(false);
    expect(isInstitutionalEmail('no-es-un-correo', domains)).toBe(false);
    expect(isInstitutionalEmail('alumno@sub.uttcampus.edu.mx', domains)).toBe(false);
  });

  it('describe los dominios permitidos para la interfaz', () => {
    expect(describeAllowedEmailDomains(['uttcampus.edu.mx', '@utt.edu.mx', ''])).toBe(
      '@uttcampus.edu.mx o @utt.edu.mx',
    );
  });
});
