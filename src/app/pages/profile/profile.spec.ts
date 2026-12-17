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
    auth.setSession('nurse1', 7);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('retrieves and displays all logged-in nurse data including the profile picture', () => {
    const request = http.expectOne('http://127.0.0.1:8000/nurse/id/7');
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

  it('shows a loading indicator while profile data is being fetched', () => {
    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Cargando perfil de enfermería');

    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.skeleton-profile')).toBeNull();
  });

  it('shows an empty state when no nurse data is present', () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    (fixture.componentInstance as unknown as { nurse: { set: (v: null) => void } }).nurse.set(null);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.state-empty')?.textContent).toContain(
      'Sin datos de perfil',
    );
  });

  it('falls back to the nurse directory when /nurse/id/:id is unauthorized', () => {
    http
      .expectOne('http://127.0.0.1:8000/nurse/id/7')
      .flush({ message: 'No autorizado' }, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([
      {
        id: 7,
        name: 'Elena Navarro',
        username: 'nurse1',
        email: 'elena@hospital.org',
        status: 'active',
        profileImage: null,
        createdAt: null,
        updatedAt: null,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Elena Navarro');
  });

  it('shows an error message if loading the profile fails', () => {
    http
      .expectOne('http://127.0.0.1:8000/nurse/id/7')
      .flush({ success: false, message: 'Enfermera no encontrada' }, { status: 404, statusText: 'Not Found' });
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Enfermera no encontrada',
    );
  });

  it('does not request the profile and shows an error when the session has no nurse ID', () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();
    fixture.destroy();

    auth.setSession('nurse1', null);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse/id/7');
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Inicia sesión de nuevo.',
    );
  });

  it('prefills the edit form, updates the nurse, and reflects the saved data', async () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: '/images/elena.png',
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const editButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Editar perfil'),
    ) as HTMLButtonElement;
    editButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect((fixture.nativeElement.querySelector('#profile-name') as HTMLInputElement).value).toBe(
      'Elena Navarro',
    );
    expect((fixture.nativeElement.querySelector('#profile-username') as HTMLInputElement).value).toBe(
      'nurse1',
    );
    expect((fixture.nativeElement.querySelector('#profile-email') as HTMLInputElement).value).toBe(
      'elena@hospital.org',
    );
    expect((fixture.nativeElement.querySelector('#profile-image') as HTMLInputElement).value).toBe(
      '/images/elena.png',
    );

    const nameInput = fixture.nativeElement.querySelector('#profile-name') as HTMLInputElement;
    nameInput.value = 'Elena García';
    nameInput.dispatchEvent(new Event('input'));
    const usernameInput = fixture.nativeElement.querySelector('#profile-username') as HTMLInputElement;
    usernameInput.value = 'elena.garcia';
    usernameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Guardar cambios'),
    ) as HTMLButtonElement;
    saveButton.click();
    fixture.detectChanges();

    const updateRequest = http.expectOne('http://127.0.0.1:8000/nurse/7');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual({
      name: 'Elena García',
      username: 'elena.garcia',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: '/images/elena.png',
    });
    updateRequest.flush({
      id: 7,
      name: 'Elena García',
      username: 'elena.garcia',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: '/images/elena.png',
      createdAt: '2026-01-10 09:30:00',
      updatedAt: '2026-12-16 15:43:00',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Elena García');
    expect(fixture.nativeElement.textContent).toContain('elena.garcia');
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Tus datos se han actualizado correctamente.',
    );
    expect(auth.username()).toBe('elena.garcia');
  });

  it('shows backend validation errors without leaving edit mode', () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const editButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Editar perfil'),
    ) as HTMLButtonElement;
    editButton.click();
    fixture.detectChanges();

    const emailInput = fixture.nativeElement.querySelector('#profile-email') as HTMLInputElement;
    emailInput.value = 'taken@hospital.org';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const saveButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Guardar cambios'),
    ) as HTMLButtonElement;
    saveButton.click();

    http.expectOne('http://127.0.0.1:8000/nurse/7').flush(
      {
        success: false,
        message: 'Username or email is already in use',
        errors: { email: 'El email ya existe' },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#profile-email')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Username or email is already in use');
    expect(fixture.nativeElement.textContent).toContain('El email ya existe');
  });

  it('rejects usernames containing spaces when editing without sending an update', async () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const editButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Editar perfil'),
    ) as HTMLButtonElement;
    editButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const usernameInput = fixture.nativeElement.querySelector('#profile-username') as HTMLInputElement;
    usernameInput.value = 'nurse 1';
    usernameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const saveButton = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => (button as HTMLButtonElement).textContent?.includes('Guardar cambios'),
    ) as HTMLButtonElement;
    saveButton.click();
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse/7');
    expect(fixture.nativeElement.textContent).toContain('El username no puede contener espacios.');
  });

  it('logs out and redirects to /login when clicking Cerrar sesión', async () => {
    const router = TestBed.inject(Router);
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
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

  it('opens a confirmation dialog and cancels without calling delete endpoint', () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.profile-actions button'),
    ) as HTMLButtonElement[];
    const unsubscribeButton = buttons.find((btn) => btn.textContent?.includes('Darse de baja'));
    expect(unsubscribeButton).toBeTruthy();

    unsubscribeButton!.click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement | null;
    expect(dialog).toBeTruthy();

    const cancelButton = Array.from(dialog!.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Cancelar'),
    ) as HTMLButtonElement;
    cancelButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    http.expectNone('http://127.0.0.1:8000/nurse/delete/7');
    expect(auth.isLoggedIn()).toBe(true);
  });

  it('deletes the nurse account after confirmation, logs out, and redirects to home', async () => {
    const router = TestBed.inject(Router);
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const unsubscribeButton = Array.from(
      fixture.nativeElement.querySelectorAll('.profile-actions button'),
    ).find((btn) => (btn as HTMLButtonElement).textContent?.includes('Darse de baja')) as HTMLButtonElement;
    unsubscribeButton.click();
    fixture.detectChanges();

    const confirmButton = Array.from(
      fixture.nativeElement.querySelectorAll('[role="dialog"] button'),
    ).find((btn) =>
      (btn as HTMLButtonElement).textContent?.includes('Confirmar baja'),
    ) as HTMLButtonElement;
    confirmButton.click();
    fixture.detectChanges();

    const deleteRequest = http.expectOne('http://127.0.0.1:8000/nurse/delete/7');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush({ success: true, message: 'Enfermera eliminada' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(auth.isLoggedIn()).toBe(false);
    expect(router.url).toBe('/');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('displays an error message and keeps the session if account deletion fails', () => {
    http.expectOne('http://127.0.0.1:8000/nurse/id/7').flush({
      id: 7,
      name: 'Elena Navarro',
      username: 'nurse1',
      email: 'elena@hospital.org',
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    fixture.detectChanges();

    const unsubscribeButton = Array.from(
      fixture.nativeElement.querySelectorAll('.profile-actions button'),
    ).find((btn) => (btn as HTMLButtonElement).textContent?.includes('Darse de baja')) as HTMLButtonElement;
    unsubscribeButton.click();
    fixture.detectChanges();

    const confirmButton = Array.from(
      fixture.nativeElement.querySelectorAll('[role="dialog"] button'),
    ).find((btn) =>
      (btn as HTMLButtonElement).textContent?.includes('Confirmar baja'),
    ) as HTMLButtonElement;
    confirmButton.click();
    fixture.detectChanges();

    const deleteRequest = http.expectOne('http://127.0.0.1:8000/nurse/delete/7');
    deleteRequest.flush(
      { message: 'No se pudo eliminar la cuenta de enfermería.' },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(auth.isLoggedIn()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="dialog"] [role="alert"]')?.textContent).toContain(
      'No se pudo eliminar la cuenta de enfermería.',
    );
  });
});
