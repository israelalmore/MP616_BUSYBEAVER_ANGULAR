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
  });

  it('stores and clears the logged-in nurse username', () => {
    const auth = TestBed.inject(AuthService);

    auth.setSession('  nurse1  ');
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.username()).toBe('nurse1');

    auth.logout();
    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.username()).toBeNull();
  });
});
