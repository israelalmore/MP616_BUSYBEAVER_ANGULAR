import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';
import { Icon } from '../../atoms/icon/icon';
import { AuthService } from '../../core/auth.service';
import { BackendService } from '../../core/backend.service';
import { PageLayout } from '../../templates/page-layout/page-layout';

@Component({
  imports: [Icon, PageLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  private readonly backend = inject(HttpClient, { optional: true }) ? inject(BackendService) : null;

  protected readonly totalNurses = signal<number | null>(null);
  protected readonly activeNurses = signal<number | null>(null);
  protected readonly loadingStats = signal(false);

  protected readonly searchQuery = new FormControl('', { nonNullable: true });
  protected readonly searchForm = new FormGroup({ query: this.searchQuery });

  protected readonly accountLink = computed(() => (this.auth.isLoggedIn() ? '/profile' : '/login'));
  protected readonly accountLabel = computed(() =>
    this.auth.isLoggedIn() ? 'Mi perfil' : 'Acceso profesional',
  );
  protected readonly accountDescription = computed(() =>
    this.auth.isLoggedIn()
      ? 'Consulta y actualiza tus datos de enfermería o gestiona tu sesión.'
      : 'Inicia sesión para consultar tu ficha, estado y datos de contacto.',
  );

  ngOnInit(): void {
    if (!this.backend) return;

    this.loadingStats.set(true);
    this.backend
      .getNurseStats()
      .pipe(
        catchError(() => of(null)),
        finalize(() => this.loadingStats.set(false)),
      )
      .subscribe((stats) => {
        if (!stats) return;
        this.totalNurses.set(stats.total);
        this.activeNurses.set(stats.active);
      });
  }

  protected submitSearch(): void {
    const term = this.searchQuery.value.trim();
    void this.router.navigate(['/search'], {
      queryParams: term ? { q: term } : undefined,
    });
  }
}
