import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { NurseDetail } from './nurse-detail';

describe('NurseDetail', () => {
  let fixture: ComponentFixture<NurseDetail>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NurseDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '12' }),
            },
          },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NurseDetail);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows loading state and then renders the nurse profile details', () => {
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Cargando perfil profesional',
    );

    http.expectOne('http://127.0.0.1:8000/nurse/id/12').flush({
      id: 12,
      name: 'Lucía Martínez',
      username: 'nurse2',
      email: 'lucia.martinez@example.com',
      status: 'active',
      profileImage: null,
      createdAt: '2026-01-10 09:30:00',
      updatedAt: '2026-02-14 12:15:00',
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Lucía Martínez');
    expect(element.textContent).toContain('@nurse2');
    expect(element.textContent).toContain('lucia.martinez@example.com');
    expect(element.querySelector('.back-link')?.getAttribute('href')).toBe('/registry');
  });

  it('falls back to the nurse directory when /nurse/id/:id is unauthorized', () => {
    http
      .expectOne('http://127.0.0.1:8000/nurse/id/12')
      .flush({ message: 'No autorizado' }, { status: 401, statusText: 'Unauthorized' });

    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([
      {
        id: 12,
        name: 'Lucía Martínez',
        username: 'nurse2',
        email: 'lucia.martinez@example.com',
        status: 'active',
        profileImage: null,
        createdAt: null,
        updatedAt: null,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Lucía Martínez');
  });

  it('shows an error message if loading the nurse fails', () => {
    http
      .expectOne('http://127.0.0.1:8000/nurse/id/12')
      .flush({ message: 'Profesional no encontrado' }, { status: 404, statusText: 'Not Found' });
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Profesional no encontrado',
    );
  });
});
