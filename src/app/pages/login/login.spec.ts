import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth.service';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the login illustration with descriptive text and intrinsic dimensions', () => {
    const illustration = fixture.nativeElement.querySelector('img') as HTMLImageElement;

    expect(illustration.getAttribute('src')).toBe('/assets/images/acceso-seguro.webp');
    expect(illustration.alt).toBe(
      'Ilustración de un enfermero iniciando sesión en un portal sanitario protegido con escudo y candado',
    );
    expect(illustration.getAttribute('width')).toBe('341');
    expect(illustration.getAttribute('height')).toBe('255');
  });

  it('authenticates against Symfony with the username and password and navigates to /profile', async () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse1';
    username.dispatchEvent(new Event('input'));
    password.value = 'n1pass';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    const request = http.expectOne('http://127.0.0.1:8000/nurse/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'nurse1', password: 'n1pass' });
    request.flush({ success: true, message: 'Credenciales correctas', id: 7 });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(navigateSpy).toHaveBeenCalledWith('/profile');
    expect(TestBed.inject(AuthService).nurseId()).toBe(7);
  });

  it('shows validation errors and does not call Symfony when fields are empty', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('http://127.0.0.1:8000/nurse/login');
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(2);
  });

  it('shows the Symfony authentication error for invalid credentials', async () => {
    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse1';
    username.dispatchEvent(new Event('input'));
    password.value = 'incorrecta';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    http.expectOne('http://127.0.0.1:8000/nurse/login').flush(
      { success: false, message: 'Credenciales incorrectas' },
      { status: 401, statusText: 'Unauthorized' },
    );
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.result.error')?.textContent).toContain(
      'Nombre de usuario o contraseña incorrectos.',
    );
  });

  it('provides a link back to Home', () => {
    expect(fixture.nativeElement.querySelector('.home-link')?.getAttribute('href')).toBe('/');
  });
});
