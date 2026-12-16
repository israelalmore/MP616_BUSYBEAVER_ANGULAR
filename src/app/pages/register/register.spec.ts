import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { NurseRegistrationData } from '../../models/nurse';
import { Register } from './register';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('sends nurse registration data to Symfony and navigates to login', async () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const values: NurseRegistrationData = {
      name: 'Ana García',
      username: 'ana.garcia',
      email: 'ana@example.com',
      password: 'secure-password',
    };

    for (const [field, value] of Object.entries(values)) {
      const input = fixture.nativeElement.querySelector(`#${field}`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    const request = http.expectOne('http://127.0.0.1:8000/nurse');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(values);
    request.flush({
      id: 1,
      name: values.name,
      username: values.username,
      email: values.email,
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    });
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('validates required fields and email before calling Symfony', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse');
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(4);
  });

  it('rejects a malformed email without calling Symfony', () => {
    const values: NurseRegistrationData = {
      name: 'Ana García',
      username: 'ana.garcia',
      email: 'not-an-email',
      password: 'secure-password',
    };

    for (const [field, value] of Object.entries(values)) {
      const input = fixture.nativeElement.querySelector(`#${field}`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse');
    expect(fixture.nativeElement.querySelector('.field-error')?.textContent).toContain(
      'correo electrónico válido',
    );
  });

  it('rejects usernames containing spaces before calling Symfony', async () => {
    const values: NurseRegistrationData = {
      name: 'Ana García',
      username: 'ana garcia',
      email: 'ana@example.com',
      password: 'secure-password',
    };

    for (const [field, value] of Object.entries(values)) {
      const input = fixture.nativeElement.querySelector(`#${field}`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse');
    expect(fixture.nativeElement.textContent).toContain('El username no puede contener espacios.');
  });

  it('displays field errors returned by Symfony', () => {
    const values: NurseRegistrationData = {
      name: 'Ana García',
      username: 'ana.garcia',
      email: 'ana@example.com',
      password: 'secure-password',
    };

    for (const [field, value] of Object.entries(values)) {
      const input = fixture.nativeElement.querySelector(`#${field}`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    http.expectOne('http://127.0.0.1:8000/nurse').flush(
      {
        success: false,
        message: 'Datos de la enfermera inválidos',
        errors: {
          username: 'El username ya existe',
          nurse: 'El username o el email ya existen',
        },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.result.error')?.textContent).toContain(
      'Datos de la enfermera inválidos',
    );
    const fieldErrors = [...fixture.nativeElement.querySelectorAll('.field-error')]
      .map((element) => element.textContent)
      .join(' ');
    expect(fieldErrors).toContain('El username ya existe');
    expect(fieldErrors).toContain('El username o el email ya existen');
  });

  it('links back to the login page from the Inicia sesión link', () => {
    const loginLink = fixture.nativeElement.querySelector('.login-redirect a') as HTMLAnchorElement | null;
    expect(loginLink?.getAttribute('href')).toBe('/login');
  });
});
