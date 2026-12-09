import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Department } from '../../core/models';
import { DepartmentService } from './department.service';

const department: Department = {
  id: 'department-1',
  name: 'Vinculación',
  description: 'Área de vinculación',
  logoUrl: null,
  contactEmail: 'vinculacion@utt.edu.mx',
  isActive: true,
  createdAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
};

describe('DepartmentService', () => {
  let service: DepartmentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(DepartmentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista departamentos con búsqueda y filtro de inactivos', () => {
    service
      .list({ search: 'vinculación', includeInactive: true, page: 1, limit: 9 })
      .subscribe((result) => expect(result.data).toEqual([department]));

    const request = http.expectOne(
      (candidate) =>
        candidate.url === `${environment.apiUrl}/departments` && candidate.method === 'GET',
    );

    expect(request.request.params.get('search')).toBe('vinculación');
    expect(request.request.params.get('includeInactive')).toBe('true');
    expect(request.request.params.get('limit')).toBe('9');

    request.flush({
      data: [department],
      total: 1,
      page: 1,
      limit: 9,
      totalPages: 1,
    });
  });

  it('crea un departamento', () => {
    const payload = {
      name: 'Nuevo departamento',
      description: 'Descripción',
      isActive: true,
    };

    service.create(payload).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/departments`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush(department);
  });

  it('asigna un gestor por UUID', () => {
    service.assignManager('department-1', 'user-1').subscribe();

    const request = http.expectOne(`${environment.apiUrl}/departments/department-1/managers`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ userId: 'user-1' });
    request.flush([]);
  });

  it('quita un gestor', () => {
    service.removeManager('department-1', 'user-1').subscribe();

    const request = http.expectOne(
      `${environment.apiUrl}/departments/department-1/managers/user-1`,
    );
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
