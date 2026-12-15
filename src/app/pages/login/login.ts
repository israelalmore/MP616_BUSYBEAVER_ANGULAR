import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { BackendService } from '../../core/backend.service';
import { LoginForm } from '../../organisms/login-form/login-form';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [LoginForm, PageLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly backend = inject(BackendService);
  protected readonly form = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly loginResult = signal<'success' | 'error' | null>(null);
  protected readonly loginError = signal<string | null>(null);
  protected readonly loading = signal(false);

  protected login(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;

    const { username, password } = this.form.getRawValue();
    const normalizedUsername = username.trim();
    this.loginResult.set(null);
    this.loginError.set(null);
    this.loading.set(true);

    this.backend
      .login(normalizedUsername, password)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.auth.setSession(normalizedUsername);
          this.loginResult.set('success');
        },
        error: (error: Error) => {
          this.loginError.set(error.message);
          this.loginResult.set('error');
        },
      });
  }
}
