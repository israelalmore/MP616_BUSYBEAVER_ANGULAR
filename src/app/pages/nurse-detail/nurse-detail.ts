import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, finalize, map, of, switchMap, throwError } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { Image } from '../../atoms/image/image';
import { AuthService } from '../../core/auth.service';
import { BackendService } from '../../core/backend.service';
import { StatusBadgeDirective } from '../../core/status-badge.directive';
import { Nurse } from '../../models/nurse';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [Button, Image, PageLayout, RouterLink, StatusBadgeDirective],
  selector: 'app-nurse-detail',
  styleUrl: './nurse-detail.css',
  templateUrl: './nurse-detail.html',
})
export class NurseDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly backend = inject(BackendService);
  protected readonly auth = inject(AuthService);

  protected readonly nurse = signal<Nurse | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadNurse();
  }

  protected loadNurse(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.nurse.set(null);
      this.loadError.set('El identificador de enfermería no es válido.');
      return;
    }

    const stateNurse = (history.state as { nurse?: Nurse } | null)?.nurse;
    if (stateNurse && stateNurse.id === id) {
      this.nurse.set(stateNurse);
      this.loading.set(false);
      this.loadError.set(null);
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);

    this.backend
      .getNurseById(id)
      .pipe(
        catchError((primaryError: Error) =>
          this.backend.getNurses().pipe(
            map((nurses) => nurses.find((item) => item.id === id) ?? null),
            switchMap((found) => (found ? of(found) : throwError(() => primaryError))),
            catchError(() => throwError(() => primaryError)),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (nurse) => this.nurse.set(nurse),
        error: (error: Error) => {
          this.nurse.set(null);
          this.loadError.set(error.message);
        },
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
}
