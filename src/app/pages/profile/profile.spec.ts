import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth.service';
import { Profile } from './profile';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    auth = TestBed.inject(AuthService);
    auth.setSession('nurse1');
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('retrieves and displays all logged-in nurse data including the profile picture', () => {
    const request = http.expectOne('http://127.0.0.1:8000/nurse/name/nurse1');
    expect(request.request.method).toBe('GET');

    request.flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena.navarro@hospital.org',
      status: 'active',
      profileImage: '/assets/images/equipo-enfermeria.webp',
      createdAt: '2026-01-10 09:30:00',
      updatedAt: '2026-02-14 12:15:00',
    });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const avatar = element.querySelector('.profile-avatar img') as HTMLImageElement;
    const badge = element.querySelector('.status-badge') as HTMLElement;
    const text = element.textContent ?? '';

    expect(element.querySelector('h1')?.textContent).toContain('Elena Navarro');
    expect(avatar.getAttribute('src')).toBe('/assets/images/equipo-enfermeria.webp');
    expect(avatar.alt).toBe('Foto de perfil de Elena Navarro');
    expect(badge.classList.contains('is-active')).toBe(true);
    expect(text).toContain('7');
    expect(text).toContain('nurse1');
    expect(text).toContain('elena.navarro@hospital.org');
    expect(text).toContain('active');
    expect(text).toContain('2026-01-10 09:30:00');
    expect(text).toContain('2026-02-14 12:15:00');
  });

  it('shows an error message if loading the profile fails', () => {
    http
      .expectOne('http://127.0.0.1:8000/nurse/name/nurse1')
      .flush({ success: false, message: 'Enfermera no encontrada' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Enfermera no encontrada',
    );
  });

  it('logs out and redirects to /login when clicking Cerrar sesión', async () => {
    const router = TestBed.inject(Router);
    http.expectOne('http://127.0.0.1:8000/nurse/name/nurse1').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'inactive',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.status-badge') as HTMLElement;
    expect(badge.classList.contains('is-inactive')).toBe(true);

    const logoutButton = fixture.nativeElement.querySelector('.profile-actions button') as HTMLButtonElement;
    logoutButton.click();
    await fixture.whenStable();

    expect(auth.isLoggedIn()).toBe(false);
    expect(router.url).toBe('/login');
  });
});
