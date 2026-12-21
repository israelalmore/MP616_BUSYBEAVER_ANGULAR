import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { Icon } from '../../atoms/icon/icon';
import { BackendService } from '../../core/backend.service';
import { Nurse } from '../../models/nurse';
import { NurseList as NurseListOrganism } from '../../organisms/nurse-list/nurse-list';
import { PageLayout } from '../../templates/page-layout/page-layout';

export type StatusFilter = 'all' | 'active' | 'inactive';
export type SortField = 'id' | 'name' | 'username';
export type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 24;

@Component({
  imports: [Button, Icon, NurseListOrganism, PageLayout],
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

  protected readonly statusFilter = signal<StatusFilter>('all');
  protected readonly onlyFavorites = signal(false);
  protected readonly sortField = signal<SortField>('id');
  protected readonly sortDirection = signal<SortDirection>('asc');
  protected readonly visibleCount = signal(PAGE_SIZE);
  protected readonly currentPage = signal(1);
  protected readonly hasMoreBackend = signal(true);
  protected readonly loadingMore = signal(false);

  protected readonly hasActiveFilters = computed(
    () => this.statusFilter() !== 'all' || this.onlyFavorites(),
  );

  protected readonly filteredNurses = computed(() => {
    const status = this.statusFilter();
    const favoritesOnly = this.onlyFavorites();
    const favoriteIds = this.favorites();
    const field = this.sortField();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;

    return this.nurses()
      .filter((nurse) => {
        if (favoritesOnly && !favoriteIds.has(nurse.id)) return false;

        if (status !== 'all') {
          const isActive = nurse.status?.trim().toLowerCase() === 'active';
          if (status === 'active' && !isActive) return false;
          if (status === 'inactive' && isActive) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (field === 'name') {
          return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }) * direction;
        }
        if (field === 'username') {
          return (
            (a.username ?? '').localeCompare(b.username ?? '', 'es', { sensitivity: 'base' }) *
            direction
          );
        }
        return (a.id - b.id) * direction;
      });
  });

  protected readonly visibleNurses = computed(() =>
    this.filteredNurses().slice(0, this.visibleCount()),
  );

  protected readonly hasMoreNurses = computed(
    () => this.visibleCount() < this.filteredNurses().length || this.hasMoreBackend(),
  );

  ngOnInit(): void {
    this.backend
      .getNursesPage(1, PAGE_SIZE)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (nurses) => {
          this.nurses.set(nurses);
          this.hasMoreBackend.set(nurses.length === PAGE_SIZE);
        },
        error: (error: Error) => this.loadError.set(error.message),
      });
  }

  protected toggleFavorite(id: number): void {
    this.favorites.update((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  protected setStatusFilter(status: StatusFilter): void {
    this.statusFilter.set(status);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected toggleFavoritesFilter(): void {
    this.onlyFavorites.update((current) => !current);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected setSortField(field: SortField): void {
    this.sortField.set(field);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected toggleSortDirection(): void {
    this.sortDirection.update((current) => (current === 'asc' ? 'desc' : 'asc'));
    this.visibleCount.set(PAGE_SIZE);
  }

  protected clearFilters(): void {
    this.statusFilter.set('all');
    this.onlyFavorites.set(false);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected showMore(): void {
    if (this.visibleCount() < this.filteredNurses().length) {
      this.visibleCount.update((current) => current + PAGE_SIZE);
      return;
    }

    if (!this.hasMoreBackend() || this.loadingMore()) return;

    const nextPage = this.currentPage() + 1;
    this.loadingMore.set(true);
    this.backend
      .getNursesPage(nextPage, PAGE_SIZE)
      .pipe(finalize(() => this.loadingMore.set(false)))
      .subscribe({
        next: (more) => {
          this.nurses.update((current) => current.concat(more));
          this.currentPage.set(nextPage);
          this.hasMoreBackend.set(more.length === PAGE_SIZE);
          this.visibleCount.update((current) => current + PAGE_SIZE);
        },
        error: (error: Error) => this.loadError.set(error.message),
      });
  }
}
