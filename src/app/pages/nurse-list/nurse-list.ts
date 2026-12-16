import { NgIf } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { BackendService } from '../../core/backend.service';
import { Icon } from '../../atoms/icon/icon';
import { Nurse } from '../../models/nurse';
import { NurseList as NurseListOrganism } from '../../organisms/nurse-list/nurse-list';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [Icon, NgIf, NurseListOrganism, PageLayout],
  selector: 'app-nurse-list',
  styleUrl: './nurse-list.css',
  templateUrl: './nurse-list.html',
})
export class NurseList implements OnInit {
  private readonly backend = inject(BackendService);
  protected readonly nurses = signal<Nurse[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly favorites = signal(new Set<number>());
  protected readonly favoriteCount = computed(() => this.favorites().size);

  ngOnInit(): void {
    this.backend
      .getNurses()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (nurses) => this.nurses.set(nurses),
        error: (error: Error) => this.loadError.set(error.message),
      });
  }

  protected toggleFavorite(id: number): void {
    this.favorites.update((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
}
