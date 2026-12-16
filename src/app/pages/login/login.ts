import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { BackendService } from '../../core/backend.service';
import { LoginCredentials } from '../../models/login-credentials';
import { LoginForm } from '../../organisms/login-form/login-form';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [LoginForm, PageLayout, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly backend = inject(BackendService);
  private readonly router = inject(Router);

  protected readonly credentials = new LoginCredentials();
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected login(credentials: LoginCredentials): void {
    if (this.isSubmitting()) return;

    const normalizedUsername = credentials.username.trim();
    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    this.backend
      .login(normalizedUsername, credentials.password)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (nurseId) => {
          this.auth.setSession(normalizedUsername, nurseId);
          void this.router.navigateByUrl('/profile');
        },
        error: (error: unknown) => {
          this.errorMessage.set(
            error instanceof Error
              ? error.message
              : 'No se pudo iniciar sesión. Revisa el usuario y la contraseña.',
          );
        },
      });
  }
}
