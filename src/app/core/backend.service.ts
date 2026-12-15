import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { Nurse, NurseRecord } from '../models/nurse';
import { BACKEND_CONFIG } from './backend-config';

interface LoginResponse {
  success: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class BackendService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(BACKEND_CONFIG);

  login(username: string, password: string): Observable<void> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/nurse/login`, { username, password })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Nombre de usuario o contraseña incorrectos.');
          }
        }),
        catchError((error: unknown) => throwError(() => this.toUserError(error, true))),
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

  getNurseByUsername(username: string): Observable<Nurse> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    const normalized = username.trim();
    if (!normalized) {
      return throwError(() => new Error('No hay ninguna enfermera autenticada.'));
    }

    return this.http
      .get<NurseRecord>(`${this.apiUrl}/nurse/name/${encodeURIComponent(normalized)}`)
      .pipe(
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

  private toUserError(error: unknown, isLogin = false): Error {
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
      return new Error('Symfony o la base de datos no están disponibles en este momento.');
    }

    const message = this.errorMessage(error.error);
    return new Error(message || `La solicitud a Symfony falló (HTTP ${error.status}).`);
  }

  private errorMessage(body: unknown): string | null {
    if (typeof body !== 'object' || body === null) return null;
    const candidate = body as { message?: unknown };
    return typeof candidate.message === 'string' ? candidate.message : null;
  }
}
