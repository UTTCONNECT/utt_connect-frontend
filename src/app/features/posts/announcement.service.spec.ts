import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Announcement } from '../../core/models';
import { AnnouncementService } from './announcement.service';

const announcement: Announcement = {
  id: 'announcement-1',
  departmentId: 'department-1',
  departmentName: 'Vinculación',
  authorUserId: 'user-1',
  authorName: 'Meredith',
  title: 'Convocatoria',
  body: 'Contenido',
  attachments: [],
  publishedAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
};

describe('AnnouncementService', () => {
  let service: AnnouncementService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AnnouncementService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista avisos enviando filtros y paginación', () => {
    service
      .list({
        search: 'becas',
        departmentId: 'department-1',
        page: 2,
        limit: 9,
      })
      .subscribe((result) => expect(result.data).toEqual([announcement]));

    const request = http.expectOne(
      (candidate) =>
        candidate.url === `${environment.apiUrl}/announcements` && candidate.method === 'GET',
    );

    expect(request.request.params.get('search')).toBe('becas');
    expect(request.request.params.get('departmentId')).toBe('department-1');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('limit')).toBe('9');

    request.flush({
      data: [announcement],
      total: 1,
      page: 2,
      limit: 9,
      totalPages: 1,
    });
  });

  it('crea un aviso con POST', () => {
    const payload = {
      departmentId: 'department-1',
      title: 'Nuevo aviso',
      body: 'Detalle',
      attachments: [],
    };

    service.create(payload).subscribe((created) => {
      expect(created.id).toBe(announcement.id);
    });

    const request = http.expectOne(`${environment.apiUrl}/announcements`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush(announcement);
  });

  it('archiva un aviso con DELETE', () => {
    service.remove('announcement-1').subscribe();

    const request = http.expectOne(`${environment.apiUrl}/announcements/announcement-1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
