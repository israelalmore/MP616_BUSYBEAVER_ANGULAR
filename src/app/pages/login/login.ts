import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { BackendService } from '../../core/backend.service';
import { LoginCredentials } from '../../models/login-credentials';
import { LoginForm } from '../../organisms/login-form/login-form';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [LoginForm, PageLayout],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly backendService = inject(BackendService);
  private readonly router = inject(Router);

  protected readonly credentials = new LoginCredentials();
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected login(credentials: LoginCredentials): void {
    if (this.isSubmitting()) return;

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    this.backendService
      .login(credentials.username.trim(), credentials.password)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/registry');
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
