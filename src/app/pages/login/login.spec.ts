import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { routes } from '../../app.routes';
import { BackendService } from '../../core/backend.service';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let router: Router;
  let backendServiceMock: { login: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    backendServiceMock = {
      login: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter(routes),
        { provide: BackendService, useValue: backendServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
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

  it('authenticates via BackendService and navigates to /registry on success', async () => {
    backendServiceMock.login.mockReturnValue(of(void 0));
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse13';
    username.dispatchEvent(new Event('input'));
    password.value = 'Salud123!';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(backendServiceMock.login).toHaveBeenCalledWith('nurse13', 'Salud123!');
    expect(navigateSpy).toHaveBeenCalledWith('/registry');
  });

  it('shows validation errors and does not call BackendService when fields are empty', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(backendServiceMock.login).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(2);
  });

  it('shows an error message when credentials are incorrect', async () => {
    backendServiceMock.login.mockReturnValue(
      throwError(() => new Error('Credenciales incorrectas')),
    );

    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse13';
    username.dispatchEvent(new Event('input'));
    password.value = 'incorrecta';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.result.error')?.textContent).toContain(
      'Credenciales incorrectas',
    );
  });

  it('provides a link back to Home', () => {
    expect(fixture.nativeElement.querySelector('.home-link')?.getAttribute('href')).toBe('/');
  });
});
