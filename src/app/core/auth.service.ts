import { computed, Injectable, signal } from '@angular/core';

const SESSION_KEY = 'busy_beaver_nurse_username';
const SESSION_ID_KEY = 'busy_beaver_nurse_id';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _loggedInUsername = signal<string | null>(this.readStoredUsername());
  private readonly _loggedInNurseId = signal<number | null>(this.readStoredNurseId());

  readonly username = this._loggedInUsername.asReadonly();
  readonly nurseId = this._loggedInNurseId.asReadonly();
  readonly isLoggedIn = computed(
    () => this._loggedInUsername() !== null && this._loggedInNurseId() !== null,
  );

  setSession(username: string, nurseId: number | null): void {
    const normalized = username.trim();
    if (!normalized || (nurseId !== null && (!Number.isInteger(nurseId) || nurseId <= 0))) return;

    this._loggedInUsername.set(normalized);
    this._loggedInNurseId.set(nurseId);
    this.writeStoredUsername(normalized);
    this.writeStoredNurseId(nurseId);
  }

  logout(): void {
    this._loggedInUsername.set(null);
    this._loggedInNurseId.set(null);
    this.writeStoredUsername(null);
    this.writeStoredNurseId(null);
  }

  private readStoredUsername(): string | null {
    try {
      const value = globalThis.sessionStorage?.getItem(SESSION_KEY);
      return value?.trim() ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private readStoredNurseId(): number | null {
    try {
      const value = globalThis.sessionStorage?.getItem(SESSION_ID_KEY);
      if (!value) return null;

      const nurseId = Number(value);
      return Number.isInteger(nurseId) && nurseId > 0 ? nurseId : null;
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

  private writeStoredNurseId(nurseId: number | null): void {
    try {
      if (nurseId === null) {
        globalThis.sessionStorage?.removeItem(SESSION_ID_KEY);
      } else {
        globalThis.sessionStorage?.setItem(SESSION_ID_KEY, String(nurseId));
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }
}
