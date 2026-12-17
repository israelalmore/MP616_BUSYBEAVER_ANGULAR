import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { BackendService } from '../../core/backend.service';
import { NurseCard } from '../../molecules/nurse-card/nurse-card';
import { SearchBar } from '../../molecules/search-bar/search-bar';
import { Nurse } from '../../models/nurse';
import { PageLayout } from '../../templates/page-layout/page-layout';

const PAGE_SIZE = 24;

@Component({
  imports: [Button, NurseCard, PageLayout, ReactiveFormsModule, SearchBar],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class Search implements OnInit {
  private readonly backend = inject(BackendService);
  private readonly route = inject(ActivatedRoute);

  protected readonly nurses = signal<Nurse[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly form = new FormGroup({ query: this.query });
  protected readonly searchedTerm = signal<string | null>(null);
  protected readonly visibleCount = signal(PAGE_SIZE);
  protected readonly results = computed(() => {
    const term = this.normalize(this.searchedTerm() ?? '');
    return term
      ? this.nurses().filter((nurse) =>
          this.normalize(`${nurse.name} ${nurse.username ?? ''} ${nurse.email ?? ''}`).includes(term),
        )
      : this.nurses();
  });
  protected readonly visibleResults = computed(() => this.results().slice(0, this.visibleCount()));

  ngOnInit(): void {
    const initialQuery = this.route.snapshot.queryParamMap.get('q')?.trim() ?? '';
    if (initialQuery) {
      this.query.setValue(initialQuery);
      this.searchedTerm.set(initialQuery);
    }

    this.backend
      .getNurses()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (nurses) => this.nurses.set(nurses),
        error: (error: Error) => this.loadError.set(error.message),
      });
  }

  protected search(): void {
    this.searchedTerm.set(this.query.value.trim());
    this.visibleCount.set(PAGE_SIZE);
  }

  protected clear(): void {
    this.query.reset('');
    this.searchedTerm.set(null);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected showMore(): void {
    this.visibleCount.update((current) => current + PAGE_SIZE);
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
