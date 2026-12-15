import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';

export interface BackendConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  symfonyUrl?: string;
}

export const BACKEND_CONFIG = new InjectionToken<BackendConfig>('BACKEND_CONFIG', {
  providedIn: 'root',
  factory: () => environment,
});
