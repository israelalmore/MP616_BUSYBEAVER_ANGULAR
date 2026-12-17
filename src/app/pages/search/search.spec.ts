import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { Search } from './search';

describe('Search', () => {
  let fixture: ComponentFixture<Search>;
  let element: HTMLElement;
  let http: HttpTestingController;

  const nurses = [
    { id: 1, name: 'María García', username: 'maria', email: 'maria@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 2, name: 'Carlos Ruiz', username: 'carlos', email: 'carlos@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 3, name: 'Marta López', username: 'marta', email: 'marta@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 4, name: 'Lucía Fernández', username: 'lucia', email: 'lucia@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 5, name: 'Mario Sánchez', username: 'mario', email: 'mario@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 6, name: 'Javier Torres', username: 'javier', email: 'javier@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
    { id: 7, name: 'Ana Gómez', username: 'ana', email: 'ana@example.com', status: 'active', profileImage: null, createdAt: null, updatedAt: null },
  ];

  const searchFor = (term: string) => {
    const input = element.querySelector('input') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  const names = () =>
    Array.from(element.querySelectorAll('.nurse-card strong')).map((n) => n.textContent?.trim());

  const createFixture = async () => {
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Search);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await createFixture();
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush(nurses);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('renders the icons and a link back to Home', () => {
    const illustration = element.querySelector('img') as HTMLImageElement;

    expect(illustration.getAttribute('src')).toBe('/assets/images/buscar-directorio.webp');
    expect(illustration.alt).toBe(
      'Ilustración de una enfermera usando una lupa para filtrar y buscar nombres en el directorio sanitario',
    );
    expect(illustration.getAttribute('width')).toBe('341');
    expect(illustration.getAttribute('height')).toBe('258');
    expect(element.querySelector('svg[role="img"]')).toBeTruthy();
    expect(element.querySelector('.search-icon')).toBeTruthy();
    expect(element.querySelector('.home-link')?.getAttribute('href')).toBe('/');
  });

  it('lists every nurse before searching', () => {
    expect(names().length).toBe(7);
  });

  it('paginates large result sets and loads more on click', async () => {
    fixture.destroy();
    TestBed.resetTestingModule();
    await createFixture();

    const manyNurses = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      name: `Nurse ${index + 1}`,
      username: `nurse${index + 1}`,
      email: `nurse${index + 1}@example.com`,
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    }));
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush(manyNurses);
    fixture.detectChanges();

    expect(names()).toHaveLength(24);
    (element.querySelector('.pagination-bar button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(names()).toHaveLength(30);
  });

  it('returns exactly 3 results when searching "Mar"', () => {
    searchFor('Mar');

    expect(names()).toEqual(['María García', 'Marta López', 'Mario Sánchez']);
    expect(element.querySelector('.results-count')?.textContent).toContain('3 resultados');
  });

  it('ignores case and accents', () => {
    searchFor('LUCIA');

    expect(names()).toEqual(['Lucía Fernández']);
  });

  it('shows a message when nothing matches', () => {
    searchFor('Pedro');

    expect(names().length).toBe(0);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Pedro');
  });

  it('restores the full list after clearing the search', () => {
    searchFor('Mar');
    (element.querySelector('.link-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(names().length).toBe(7);
    expect((element.querySelector('input') as HTMLInputElement).value).toBe('');
  });
});
