import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { BACKEND_CONFIG } from './backend-config';
import { Nurse, NurseRecord } from '../models/nurse';

interface AuthResponse {
  access_token: string;
}

@Injectable({ providedIn: 'root' })
export class BackendService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(BACKEND_CONFIG);
  private readonly table = 'nurses';
  private readonly selectedFields =
    'id,name,username,email,status,profile_image,created_at,updated_at';
  private readonly tokenKey = 'busy-beaver-access-token';

  login(email: string, password: string): Observable<void> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    return this.http
      .post<AuthResponse>(
        `${this.config.supabaseUrl}/auth/v1/token?grant_type=password`,
        { email, password },
        { headers: this.headers() },
      )
      .pipe(
        tap(({ access_token }) => sessionStorage.setItem(this.tokenKey, access_token)),
        map(() => undefined),
        catchError((error: unknown) => throwError(() => this.toUserError(error, true))),
      );
  }

  getNurses(searchTerm = ''): Observable<Nurse[]> {
    const configurationError = this.getConfigurationError();
    if (configurationError) return throwError(() => configurationError);

    let params = new HttpParams()
      .set('select', this.selectedFields)
      .set('order', 'name.asc');
    const term = searchTerm.trim();
    if (term) {
      const filterTerm = term.replace(/[\\,()]/g, '');
      params = params.set(
        'or',
        `(name.ilike.*${filterTerm}*,username.ilike.*${filterTerm}*,email.ilike.*${filterTerm}*)`,
      );
    }

    return this.http
      .get<NurseRecord[]>(`${this.config.supabaseUrl}/rest/v1/${this.table}`, {
        headers: this.headers(),
        params,
      })
      .pipe(
        map((records) => records.map((record) => new Nurse(record))),
        catchError((error: unknown) => throwError(() => this.toUserError(error))),
      );
  }

  private headers(): HttpHeaders {
    const token = sessionStorage.getItem(this.tokenKey) || this.config.supabaseAnonKey;
    return new HttpHeaders({
      apikey: this.config.supabaseAnonKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  private getConfigurationError(): Error | null {
    if (!this.config.supabaseUrl || !this.config.supabaseAnonKey.trim()) {
      return new Error(
        'Falta configurar la URL o la clave pública de Supabase en los archivos de entorno.',
      );
    }
    return null;
  }

  private toUserError(error: unknown, isLogin = false): Error {
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error ? error : new Error('Ocurrió un error inesperado.');
    }
    if (error.status === 0) {
      return new Error('No se pudo conectar con Supabase. Comprueba tu conexión e inténtalo de nuevo.');
    }
    if (isLogin && (error.status === 400 || error.status === 401)) {
      return new Error('Correo o contraseña incorrectos.');
    }
    if (error.status === 403) {
      return new Error('Supabase denegó el acceso. Comprueba las políticas de seguridad RLS.');
    }
    if (error.status >= 500) {
      return new Error('Supabase no está disponible en este momento. Inténtalo más tarde.');
    }

    const message = this.errorMessage(error.error);
    return new Error(message || `La solicitud a Supabase falló (HTTP ${error.status}).`);
  }

  private errorMessage(body: unknown): string | null {
    if (typeof body !== 'object' || body === null) return null;
    const candidate = body as { message?: unknown; error_description?: unknown };
    if (typeof candidate.message === 'string') return candidate.message;
    if (typeof candidate.error_description === 'string') return candidate.error_description;
    return null;
  }
}
