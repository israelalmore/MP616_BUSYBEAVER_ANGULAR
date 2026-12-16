import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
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
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class BackendService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(BACKEND_CONFIG);

  login(username: string, password: string): Observable<number> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/nurse/login`, { username, password })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Nombre de usuario o contraseña incorrectos.');
          }
          if (typeof response.id !== 'number' || !Number.isInteger(response.id) || response.id <= 0) {
            throw new Error('Symfony no devolvió un identificador de enfermera válido.');
          }
          return response.id;
        }),
        catchError((error: unknown) => throwError(() => this.toUserError(error, true))),
      );
  }

  registerNurse(registration: NurseRegistrationData): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<NurseRecord>(`${this.apiUrl}/nurse`, registration)
      .pipe(
        map((record) => new Nurse(record)),
        catchError((error: unknown) => throwError(() => this.toUserError(error, false, true))),
      );
  }

  getNurses(): Observable<Nurse[]> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http.get<NurseRecord[]>(`${this.apiUrl}/nurse/index`).pipe(
      map((records) => records.map((record) => new Nurse(record))),
      catchError((error: unknown) => throwError(() => this.toUserError(error))),
    );
  }

  getNurseById(id: number): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (!Number.isInteger(id) || id <= 0) {
      return throwError(() => new Error('Identificador de enfermera no válido.'));
    }

    return this.http
      .get<NurseRecord>(`${this.apiUrl}/nurse/id/${id}`)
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

    return this.http.put<NurseRecord>(`${this.apiUrl}/nurse/${id}`, update).pipe(
      map((record) => new Nurse(record)),
      catchError((error: unknown) => throwError(() => this.toUserError(error))),
    );
  }

  deleteNurse(id: number): Observable<void> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    if (!Number.isInteger(id) || id <= 0) {
      return throwError(() => new Error('Identificador de enfermera no válido.'));
    }

    return this.http.delete<void>(`${this.apiUrl}/nurse/delete/${id}`).pipe(
      catchError((error: unknown) => throwError(() => this.toUserError(error))),
    );
  }

  private get apiUrl(): string {
    return this.config.apiBaseUrl.replace(/\/+$/, '');
  }

  private getConfigurationError(): Error | null {
    return this.config.apiBaseUrl.trim()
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
