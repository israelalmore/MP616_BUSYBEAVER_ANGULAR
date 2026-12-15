import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { Image } from '../../atoms/image/image';
import { AuthService } from '../../core/auth.service';
import { BackendService } from '../../core/backend.service';
import { StatusBadgeDirective } from '../../core/status-badge.directive';
import { Nurse } from '../../models/nurse';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [Button, Image, PageLayout, StatusBadgeDirective],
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

  ngOnInit(): void {
    const username = this.auth.username();
    if (!username) {
      this.loading.set(false);
      this.loadError.set('No hay ninguna enfermera autenticada.');
      return;
    }

    this.backend
      .getNurseByUsername(username)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (nurse) => this.nurse.set(nurse),
        error: (error: Error) => this.loadError.set(error.message),
      });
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
}
