import { CampusMapComponent } from './campus-map.component';

describe('CampusMapComponent', () => {
  let component: CampusMapComponent;

  beforeEach(() => {
    component = new CampusMapComponent();
  });

  it('inicia sin un edificio seleccionado', () => {
    expect(component.selected()).toBeNull();
    expect(component.isActive('Biblioteca')).toBe(false);
  });

  it('selecciona un edificio del croquis', () => {
    component.select('Biblioteca');

    expect(component.selected()?.name).toBe('Biblioteca');
    expect(component.selected()?.category).toBe('Servicios Académicos');
    expect(component.isActive('Biblioteca')).toBe(true);
    expect(component.isActive('Rectoría')).toBe(false);
  });

  it('ignora edificios desconocidos', () => {
    component.select('Edificio inexistente');

    expect(component.selected()).toBeNull();
  });

  it('selecciona desde el listado y limpia la selección', () => {
    component.onSelectChange({ target: { value: 'CADI' } } as unknown as Event);
    expect(component.selected()?.name).toBe('CADI');

    component.onSelectChange({ target: { value: '' } } as unknown as Event);
    expect(component.selected()).toBeNull();
  });

  it('selecciona con Enter y con la barra espaciadora', () => {
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });

    component.onKey(enter, 'Rectoría');
    expect(component.selected()?.name).toBe('Rectoría');

    component.onKey(space, 'Poliforum');
    expect(component.selected()?.name).toBe('Poliforum');
    expect(space.defaultPrevented).toBe(true);
  });
});
