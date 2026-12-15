import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginCredentials } from '../../models/login-credentials';
import { LoginForm } from './login-form';

describe('LoginForm', () => {
  let component: LoginForm;
  let fixture: ComponentFixture<LoginForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginForm],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('binds inputs with ngModel to the LoginCredentials model and emits on valid submit', async () => {
    const credentials = new LoginCredentials();
    fixture.componentRef.setInput('credentials', credentials);
    fixture.detectChanges();
    await fixture.whenStable();

    const submittedSpy = vi.fn();
    component.submitted.subscribe(submittedSpy);

    const username = fixture.nativeElement.querySelector('#username') as HTMLInputElement;
    const password = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    username.value = 'nurse13';
    username.dispatchEvent(new Event('input'));
    password.value = 'Secret123!';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(credentials.username).toBe('nurse13');
    expect(credentials.password).toBe('Secret123!');
    expect(submittedSpy).toHaveBeenCalledWith(credentials);
  });

  it('shows validation errors for empty required fields without emitting', () => {
    const submittedSpy = vi.fn();
    component.submitted.subscribe(submittedSpy);

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const errors = Array.from(
      fixture.nativeElement.querySelectorAll('.field-error') as NodeListOf<HTMLElement>,
    ).map((el) => el.textContent?.trim());

    expect(errors).toEqual([
      'El nombre de usuario es obligatorio.',
      'La contraseña es obligatoria.',
    ]);
    expect(submittedSpy).not.toHaveBeenCalled();
  });
});
