import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('starts logged out when no session exists', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.username()).toBeNull();
    expect(auth.nurseId()).toBeNull();
  });

  it('stores and clears the logged-in nurse identity', () => {
    const auth = TestBed.inject(AuthService);

    auth.setSession('  nurse1  ', 7);
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.username()).toBe('nurse1');
    expect(auth.nurseId()).toBe(7);

    auth.logout();
    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.username()).toBeNull();
    expect(auth.nurseId()).toBeNull();
  });

  it('treats a legacy username-only session as missing an ID', () => {
    sessionStorage.setItem('busy_beaver_nurse_username', 'nurse1');

    const auth = TestBed.inject(AuthService);

    expect(auth.username()).toBe('nurse1');
    expect(auth.nurseId()).toBeNull();
    expect(auth.isLoggedIn()).toBe(false);
  });
});
