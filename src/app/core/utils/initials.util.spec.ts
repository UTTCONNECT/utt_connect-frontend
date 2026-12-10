import { getInitials } from './initials.util';

describe('getInitials', () => {
  it('usa la primera y última inicial del nombre', () => {
    expect(getInitials('Ana María López')).toBe('AL');
  });

  it('usa dos letras cuando solo hay una palabra', () => {
    expect(getInitials('Andrea')).toBe('AN');
  });

  it('cae en el correo cuando no hay nombre', () => {
    expect(getInitials(null, 'juan.perez@uttcampus.edu.mx')).toBe('JU');
    expect(getInitials('   ', 'a@utt.edu.mx')).toBe('A');
  });

  it('usa un valor por defecto cuando no hay datos', () => {
    expect(getInitials(undefined, null)).toBe('UT');
  });
});
