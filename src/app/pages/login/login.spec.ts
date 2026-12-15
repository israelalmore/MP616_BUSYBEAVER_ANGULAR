import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Login } from './login';
import { routes } from '../../app.routes';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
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

  it('authenticates against Symfony with the username and password', () => {
    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse1';
    username.dispatchEvent(new Event('input'));
    password.value = 'n1pass';
    password.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('button').click();
    const request = http.expectOne('http://127.0.0.1:8000/nurse/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'nurse1', password: 'n1pass' });
    request.flush({ success: true, message: 'Credenciales correctas' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Inicio de sesión correcto',
    );
  });

  it('shows the Symfony authentication error for invalid credentials', () => {
    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse1';
    username.dispatchEvent(new Event('input'));
    password.value = 'incorrecta';
    password.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('button').click();
    http.expectOne('http://127.0.0.1:8000/nurse/login').flush(
      { success: false, message: 'Credenciales incorrectas' },
      { status: 401, statusText: 'Unauthorized' },
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Nombre de usuario o contraseña incorrectos',
    );
  });

  it('provides a link back to Home', () => {
    expect(fixture.nativeElement.querySelector('.home-link')?.getAttribute('href')).toBe('/');
  });
});
