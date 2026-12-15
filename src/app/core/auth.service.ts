import { computed, Injectable, signal } from '@angular/core';

const SESSION_KEY = 'busy_beaver_nurse_username';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _loggedInUsername = signal<string | null>(this.readStoredUsername());

  readonly username = this._loggedInUsername.asReadonly();
  readonly isLoggedIn = computed(() => this._loggedInUsername() !== null);

  setSession(username: string): void {
    const normalized = username.trim();
    if (!normalized) return;

    this._loggedInUsername.set(normalized);
    this.writeStoredUsername(normalized);
  }

  logout(): void {
    this._loggedInUsername.set(null);
    this.writeStoredUsername(null);
  }

  private readStoredUsername(): string | null {
    try {
      const value = globalThis.sessionStorage?.getItem(SESSION_KEY);
      return value?.trim() ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private writeStoredUsername(username: string | null): void {
    try {
      if (username === null) {
        globalThis.sessionStorage?.removeItem(SESSION_KEY);
      } else {
        globalThis.sessionStorage?.setItem(SESSION_KEY, username);
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }
}
