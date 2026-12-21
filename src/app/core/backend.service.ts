import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  catchError,
  EMPTY,
  expand,
  map,
  Observable,
  of,
  reduce,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { Nurse, NurseRecord, NurseRegistrationData, NurseUpdateData } from '../models/nurse';
import { BACKEND_CONFIG } from './backend-config';

export class BackendServiceError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'BackendServiceError';
  }
}

interface LoginResponse {
  success: boolean;
  message?: string;
  id?: number | string;
  nurseId?: number | string;
  nurse?: { id?: number | string };
}

export interface NurseStats {
  total: number;
  active: number;
}

const NURSE_PAGE_SIZE = 100;

@Injectable({ providedIn: 'root' })
export class BackendService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(BACKEND_CONFIG);
  private nursesCache: Observable<Nurse[]> | null = null;

  login(username: string, password: string): Observable<number> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/nurse/login`, { username, password }, { withCredentials: true })
      .pipe(
        switchMap((response) => {
          if (!response.success) {
            return throwError(
              () => new Error(response.message || 'Nombre de usuario o contraseña incorrectos.'),
            );
          }

          const resolvedId = this.parsePositiveId(
            response.id ?? response.nurseId ?? response.nurse?.id,
          );
          if (resolvedId !== null) {
            return of(resolvedId);
          }

          return this.getNurses().pipe(
            map((nurses) => {
              const normalized = username.trim().toLowerCase();
              const match = nurses.find(
                (nurse) => nurse.username?.trim().toLowerCase() === normalized,
              );
              if (!match) {
                throw new Error('Symfony no devolvió un identificador de enfermera válido.');
              }
              return match.id;
            }),
          );
        }),
        catchError((error: unknown) => throwError(() => this.toUserError(error, true))),
      );
  }

  registerNurse(registration: NurseRegistrationData): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<NurseRecord>(`${this.apiUrl}/nurse`, registration, { withCredentials: true })
      .pipe(
        map((record) => new Nurse(record)),
        tap(() => this.invalidateNursesCache()),
        catchError((error: unknown) => throwError(() => this.toUserError(error, false, true))),
      );
  }

  getNurseStats(): Observable<NurseStats> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .get<NurseStats>(`${this.apiUrl}/nurse/stats`, { withCredentials: true })
      .pipe(catchError((error: unknown) => throwError(() => this.toUserError(error))));
  }

  getNursesPage(page: number, limit = 24): Observable<Nurse[]> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .get<NurseRecord[]>(`${this.apiUrl}/nurse/index?page=${page}&limit=${limit}`, {
        withCredentials: true,
      })
      .pipe(
        map((records) => records.map((record) => new Nurse(record))),
        catchError((error: unknown) => throwError(() => this.toUserError(error))),
      );
  }

  getNurses(): Observable<Nurse[]> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (this.nursesCache) return this.nursesCache;

    const getPage = (page: number) =>
      this.http.get<NurseRecord[]>(
        `${this.apiUrl}/nurse/index?page=${page}&limit=${NURSE_PAGE_SIZE}`,
        { withCredentials: true },
      );

    this.nursesCache = getPage(1).pipe(
      expand((records, index) =>
        records.length === NURSE_PAGE_SIZE ? getPage(index + 2) : EMPTY,
      ),
      reduce((all, page) => all.concat(page), [] as NurseRecord[]),
      map((records) => records.map((record) => new Nurse(record))),
      catchError((error: unknown) => {
        this.invalidateNursesCache();
        return throwError(() => this.toUserError(error));
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.nursesCache;
  }

  getNurseById(id: number): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (!Number.isInteger(id) || id <= 0) {
      return throwError(() => new Error('Identificador de enfermera no válido.'));
    }

    return this.http
      .get<NurseRecord>(`${this.apiUrl}/nurse/id/${id}`, { withCredentials: true })
      .pipe(
        map((record) => new Nurse(record)),
        catchError((error: unknown) => throwError(() => this.toUserError(error))),
      );
  }

  updateNurse(id: number, update: NurseUpdateData): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (!Number.isInteger(id) || id <= 0) {
      return throwError(() => new Error('Identificador de enfermera no válido.'));
    }

    return this.http.put<NurseRecord>(`${this.apiUrl}/nurse/${id}`, update, { withCredentials: true }).pipe(
      map((record) => new Nurse(record)),
      tap(() => this.invalidateNursesCache()),
      catchError((error: unknown) => throwError(() => this.toUserError(error))),
    );
  }

  deleteNurse(id: number): Observable<void> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (!Number.isInteger(id) || id <= 0) {
      return throwError(() => new Error('Identificador de enfermera no válido.'));
    }

    return this.http.delete<void>(`${this.apiUrl}/nurse/delete/${id}`, { withCredentials: true }).pipe(
      tap(() => this.invalidateNursesCache()),
      catchError((error: unknown) => throwError(() => this.toUserError(error))),
    );
  }

  private invalidateNursesCache(): void {
    this.nursesCache = null;
  }

  private parsePositiveId(value: unknown): number | null {
    const numeric = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
    return Number.isInteger(numeric) && numeric > 0 ? numeric : null;
  }

  private get apiUrl(): string {
    return this.config.apiBaseUrl.replace(/\/+$/, '');
  }

  private getConfigurationError(): Error | null {
    return typeof this.config.apiBaseUrl === 'string'
      ? null
      : new Error('Falta configurar la URL de Symfony en los archivos de entorno.');
  }

  private toUserError(error: unknown, isLogin = false, preserveServerMessage = false): Error {
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error ? error : new Error('Ocurrió un error inesperado.');
    }
    if (error.status === 0) {
      return new Error(
        'No se pudo conectar con Symfony. Comprueba que el servidor esté activo en 127.0.0.1:8000.',
      );
    }
    if (isLogin && error.status === 401) {
      return new Error('Nombre de usuario o contraseña incorrectos.');
    }
    if (error.status >= 500) {
      const message = preserveServerMessage ? this.errorMessage(error.error) : null;
      return new BackendServiceError(
        message || 'Symfony o la base de datos no están disponibles en este momento.',
        this.fieldErrors(error.error),
      );
    }

    const message = this.errorMessage(error.error);
    return new BackendServiceError(
      message || `La solicitud a Symfony falló (HTTP ${error.status}).`,
      this.fieldErrors(error.error),
    );
  }

  private errorMessage(body: unknown): string | null {
    if (typeof body !== 'object' || body === null) return null;
    const candidate = body as { message?: unknown };
    return typeof candidate.message === 'string' ? candidate.message : null;
  }

  private fieldErrors(body: unknown): Record<string, string> {
    if (typeof body !== 'object' || body === null || !('errors' in body)) return {};

    const errors = body.errors;
    if (typeof errors !== 'object' || errors === null) return {};

    return Object.fromEntries(
      Object.entries(errors).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
  }
}
