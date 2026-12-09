import { TimeAgoPipe } from './time-ago.pipe';

describe('TimeAgoPipe', () => {
  const pipe = new TimeAgoPipe();

  afterEach(() => {
    vi.useRealTimers();
  });

  it('devuelve vacío para valores nulos o inválidos', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform('no-es-fecha')).toBe('');
  });

  it('describe fechas recientes en español', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));

    expect(pipe.transform(new Date('2026-01-01T10:00:00.000Z'))).toBe('hace 2 horas');
    expect(pipe.transform(new Date('2025-12-31T12:00:00.000Z'))).toBe('ayer');
  });
});
