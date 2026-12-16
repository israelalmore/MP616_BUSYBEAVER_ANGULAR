import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, map, of, switchMap, throwError } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { Image } from '../../atoms/image/image';
import { AuthService } from '../../core/auth.service';
import { BackendService, BackendServiceError } from '../../core/backend.service';
import { StatusBadgeDirective } from '../../core/status-badge.directive';
import { Nurse, NurseUpdateData } from '../../models/nurse';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [Button, FormsModule, Image, PageLayout, RouterLink, StatusBadgeDirective],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly backend = inject(BackendService);
  private readonly router = inject(Router);

  protected readonly nurse = signal<Nurse | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly hasSessionId = computed(() => this.auth.nurseId() !== null);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveMessage = signal<string | null>(null);
  protected readonly saveError = signal<string | null>(null);
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly profileForm: NurseUpdateData = {
    name: '',
    username: '',
    email: '',
    status: '',
    profileImage: null,
  };
  protected readonly confirmDeleteOpen = signal(false);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProfile();
  }

  protected loadProfile(): void {
    const nurseId = this.auth.nurseId();
    if (nurseId === null) {
      this.loading.set(false);
      this.nurse.set(null);
      this.loadError.set('No se pudo identificar a la enfermera autenticada. Inicia sesión de nuevo.');
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);

    this.backend
      .getNurseById(nurseId)
      .pipe(
        catchError((primaryError: Error) =>
          this.backend.getNurses().pipe(
            map((nurses) => nurses.find((item) => item.id === nurseId) ?? null),
            switchMap((found) => (found ? of(found) : throwError(() => primaryError))),
            catchError(() => throwError(() => primaryError)),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (nurse) => {
          this.nurse.set(nurse);
          this.setProfileForm(nurse);
        },
        error: (error: Error) => {
          this.nurse.set(null);
          this.loadError.set(error.message);
        },
      });
  }

  protected openEditForm(): void {
    const currentNurse = this.nurse();
    if (!currentNurse) return;

    this.setProfileForm(currentNurse);
    this.saveMessage.set(null);
    this.saveError.set(null);
    this.fieldErrors.set({});
    this.editing.set(true);
  }

  protected cancelEdit(): void {
    if (this.saving()) return;

    const currentNurse = this.nurse();
    if (currentNurse) this.setProfileForm(currentNurse);
    this.editing.set(false);
    this.saveError.set(null);
    this.fieldErrors.set({});
  }

  protected saveProfile(form: NgForm): void {
    const currentNurse = this.nurse();
    if (!currentNurse || form.invalid || this.saving()) {
      form.control.markAllAsTouched();
      return;
    }

    const update: NurseUpdateData = {
      ...this.profileForm,
      name: this.profileForm.name.trim(),
      username: this.profileForm.username.trim(),
      email: this.profileForm.email.trim(),
      status: this.profileForm.status.trim(),
      profileImage: this.profileForm.profileImage?.trim() || null,
    };

    this.saving.set(true);
    this.saveMessage.set(null);
    this.saveError.set(null);
    this.fieldErrors.set({});

    this.backend
      .updateNurse(currentNurse.id, update)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updatedNurse) => {
          this.nurse.set(updatedNurse);
          this.setProfileForm(updatedNurse);
          if (updatedNurse.username) this.auth.setSession(updatedNurse.username, updatedNurse.id);
          this.editing.set(false);
          this.saveMessage.set('Tus datos se han actualizado correctamente.');
        },
        error: (error: unknown) => {
          this.saveError.set(
            error instanceof Error ? error.message : 'No se pudieron guardar tus datos.',
          );
          this.fieldErrors.set(
            error instanceof BackendServiceError ? error.fieldErrors : {},
          );
        },
      });
  }

  protected serverFieldErrors(): { key: string; value: string }[] {
    return Object.entries(this.fieldErrors()).map(([key, value]) => ({ key, value }));
  }

  private setProfileForm(nurse: Nurse): void {
    this.profileForm.name = nurse.name;
    this.profileForm.username = nurse.username ?? '';
    this.profileForm.email = nurse.email ?? '';
    this.profileForm.status = nurse.status ?? '';
    this.profileForm.profileImage = nurse.profileImage ?? '';
  }

  protected initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }

  protected openDeleteConfirmation(): void {
    this.deleteError.set(null);
    this.confirmDeleteOpen.set(true);
  }

  protected closeDeleteConfirmation(): void {
    if (this.deleting()) return;
    this.confirmDeleteOpen.set(false);
    this.deleteError.set(null);
  }

  protected confirmDeleteAccount(): void {
    const currentNurse = this.nurse();
    if (!currentNurse || this.deleting()) return;

    this.deleting.set(true);
    this.deleteError.set(null);

    this.backend
      .deleteNurse(currentNurse.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.confirmDeleteOpen.set(false);
          this.auth.logout();
          void this.router.navigateByUrl('/');
        },
        error: (error: Error) => this.deleteError.set(error.message),
      });
  }
}
