import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BackendService } from './backend.service';
import { BACKEND_CONFIG } from './backend-config';

describe('BackendService', () => {
  let backend: BackendService;
  let http: HttpTestingController;

  const nurse = {
    id: 1,
    name: 'Enfermera',
    username: 'nurse1',
    email: 'nurse1@example.com',
    status: 'active',
    profileImage: null,
    createdAt: null,
    updatedAt: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(BackendService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('shares and caches nurse list requests', () => {
    const results: unknown[] = [];

    backend.getNurses().subscribe((result) => results.push(result));
    backend.getNurses().subscribe((result) => results.push(result));

    http.expectOne('/nurse/index?page=1&limit=100').flush([nurse]);

    backend.getNurses().subscribe((result) => results.push(result));

    expect(results).toHaveLength(3);
    expect(results[0]).toBe(results[1]);
    expect(results[1]).toBe(results[2]);
  });

  it('fetches all pages of a large nurse directory', () => {
    let resultLength = 0;
    const records = Array.from({ length: 1000 }, (_, index) => ({
      ...nurse,
      id: index + 1,
    }));

    backend.getNurses().subscribe((result) => {
      resultLength = result.length;
    });

    for (let page = 1; page <= 10; page++) {
      const request = http.expectOne(`/nurse/index?page=${page}&limit=100`);
      request.flush(records.slice((page - 1) * 100, page * 100));
    }

    http.expectOne('/nurse/index?page=11&limit=100').flush([]);

    expect(resultLength).toBe(1000);
  });

  it('invalidates the nurse list cache after registration', () => {
    backend.getNurses().subscribe();
    http.expectOne('/nurse/index?page=1&limit=100').flush([]);

    backend
      .registerNurse({
        name: 'Nueva enfermera',
        username: 'nurse2',
        email: 'nurse2@example.com',
        password: 'secure-password',
      })
      .subscribe();
    http.expectOne({ method: 'POST', url: '/nurse' }).flush(nurse);

    backend.getNurses().subscribe();
    http.expectOne('/nurse/index?page=1&limit=100').flush([nurse]);
  });

  it('sends withCredentials: true on API requests', () => {
    backend.login('nurse1', 'n1pass').subscribe();
    const loginReq = http.expectOne({ method: 'POST', url: '/nurse/login' });
    expect(loginReq.request.withCredentials).toBe(true);
    loginReq.flush({ success: true, id: 1 });

    backend.getNurseById(1).subscribe();
    const detailReq = http.expectOne({ method: 'GET', url: '/nurse/id/1' });
    expect(detailReq.request.withCredentials).toBe(true);
    detailReq.flush(nurse);

    backend.getNurses().subscribe();
    const listReq = http.expectOne({
      method: 'GET',
      url: '/nurse/index?page=1&limit=100',
    });
    expect(listReq.request.withCredentials).toBe(true);
    listReq.flush([nurse]);
  });

  it('supports empty apiBaseUrl for same-origin proxy requests', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BACKEND_CONFIG, useValue: { apiBaseUrl: '' } },
      ],
    });
    const proxiedBackend = TestBed.inject(BackendService);
    const proxiedHttp = TestBed.inject(HttpTestingController);

    proxiedBackend.login('nurse1', 'n1pass').subscribe();
    const loginReq = proxiedHttp.expectOne({ method: 'POST', url: '/nurse/login' });
    expect(loginReq.request.withCredentials).toBe(true);
    loginReq.flush({ success: true, id: 1 });

    proxiedBackend.getNurseById(1).subscribe();
    const detailReq = proxiedHttp.expectOne({ method: 'GET', url: '/nurse/id/1' });
    expect(detailReq.request.withCredentials).toBe(true);
    detailReq.flush(nurse);

    proxiedHttp.verify();
  });
});
