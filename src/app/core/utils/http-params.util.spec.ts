import { toHttpParams } from './http-params.util';

describe('toHttpParams', () => {
  it('incluye solo valores definidos y no vacíos', () => {
    const params = toHttpParams({
      search: 'becas',
      page: 2,
      includeInactive: false,
      empty: '',
      missing: undefined,
      nullable: null,
    });

    expect(params.get('search')).toBe('becas');
    expect(params.get('page')).toBe('2');
    expect(params.get('includeInactive')).toBe('false');
    expect(params.has('empty')).toBe(false);
    expect(params.has('missing')).toBe(false);
    expect(params.has('nullable')).toBe(false);
  });
});
