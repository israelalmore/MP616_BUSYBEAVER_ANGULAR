import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BackendService, BackendServiceError } from '../../core/backend.service';
import { NurseRegistrationData } from '../../models/nurse';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [FormsModule, PageLayout, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly backend = inject(BackendService);
  private readonly router = inject(Router);

  protected readonly registration: NurseRegistrationData = {
    name: '',
    username: '',
    email: '',
    password: '',
  };
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly additionalErrors = computed(() =>
    Object.entries(this.fieldErrors()).filter(
      ([field]) => !['name', 'username', 'email', 'password'].includes(field),
    ),
  );

  protected submit(form: NgForm): void {
    if (form.invalid || this.isSubmitting()) {
      form.control.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.fieldErrors.set({});
    this.isSubmitting.set(true);

    this.backend
      .registerNurse({
        ...this.registration,
        name: this.registration.name.trim(),
        username: this.registration.username.trim(),
        email: this.registration.email.trim(),
      })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl('/login'),
        error: (error: unknown) => {
          this.errorMessage.set(
            error instanceof Error ? error.message : 'No se pudo registrar la enfermera.',
          );
          this.fieldErrors.set(
            error instanceof BackendServiceError ? error.fieldErrors : {},
          );
        },
      });
  }
}
