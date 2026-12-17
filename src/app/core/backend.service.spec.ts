import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BackendService } from './backend.service';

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

    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([nurse]);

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
      const request = http.expectOne(`http://127.0.0.1:8000/nurse/index?page=${page}&limit=100`);
      request.flush(records.slice((page - 1) * 100, page * 100));
    }

    http.expectOne('http://127.0.0.1:8000/nurse/index?page=11&limit=100').flush([]);

    expect(resultLength).toBe(1000);
  });

  it('invalidates the nurse list cache after registration', () => {
    backend.getNurses().subscribe();
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([]);

    backend
      .registerNurse({
        name: 'Nueva enfermera',
        username: 'nurse2',
        email: 'nurse2@example.com',
        password: 'secure-password',
      })
      .subscribe();
    http.expectOne({ method: 'POST', url: 'http://127.0.0.1:8000/nurse' }).flush(nurse);

    backend.getNurses().subscribe();
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([nurse]);
  });
});
