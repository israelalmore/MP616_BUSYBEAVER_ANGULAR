import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { NurseList } from './nurse-list';

describe('NurseList', () => {
  let fixture: ComponentFixture<NurseList>;
  let http: HttpTestingController;

  const nurses = Array.from({ length: 6 }, (_, index) => ({
    id: index + 1,
    name: `Enfermera ${index + 1}`,
    username: `nurse${index + 1}`,
    email: `nurse${index + 1}@example.com`,
    status: 'active',
    profileImage: index === 0 ? '/images/nurse-1.png' : null,
    createdAt: null,
    updatedAt: null,
  }));

  const createFixture = async () => {
    await TestBed.configureTestingModule({
      imports: [NurseList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NurseList);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await createFixture();
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush(nurses);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('displays every registered nurse, an icon, and navigation to Home', () => {
    const element = fixture.nativeElement as HTMLElement;
    const illustration = element.querySelector('img') as HTMLImageElement;

    expect(illustration.getAttribute('src')).toBe('/assets/images/equipo-enfermeria.webp');
    expect(illustration.alt).toBe(
      'Ilustración de un equipo diverso de cinco profesionales de enfermería con carpetas y fichas digitales',
    );
    expect(illustration.getAttribute('width')).toBe('396');
    expect(illustration.getAttribute('height')).toBe('274');
    expect(element.querySelectorAll('.nurse-card')).toHaveLength(6);
    const profilePicture = element.querySelector('.nurse-card app-image img') as HTMLImageElement;
    expect(profilePicture.getAttribute('src')).toBe('/images/nurse-1.png');
    expect(profilePicture.alt).toBe('Foto de perfil de Enfermera 1');
    const noPictureFallback = element.querySelectorAll('.nurse-card app-image span')[0];
    expect(noPictureFallback.textContent).toBe('E2');
    expect(element.textContent).toContain('nurse1');
    expect(element.querySelector('svg[role="img"]')).toBeTruthy();
    expect(element.querySelector('a[routerLink="/"]')).toBeTruthy();
  });

  it('shows an empty state when the backend returns no nurses', async () => {
    fixture.destroy();
    TestBed.resetTestingModule();
    await createFixture();
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No hay profesionales registrados.');
    expect(fixture.nativeElement.querySelector('app-nurse-list-organism')).toBeNull();
  });

  it('updates the visible favorites count when a nurse is selected', () => {
    const element = fixture.nativeElement as HTMLElement;
    const favoriteButton = element.querySelector('.favorite-button') as HTMLButtonElement;

    favoriteButton.click();
    fixture.detectChanges();

    expect(element.querySelector('.list-summary')?.textContent).toContain('1 favoritos');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('1 profesional guardado');
    expect(favoriteButton.getAttribute('aria-pressed')).toBe('true');
  });

  it('filters by status and sorts by id or name in both directions', () => {
    const element = fixture.nativeElement as HTMLElement;
    const cardNames = () =>
      Array.from(element.querySelectorAll('.nurse-card h2')).map((node) => node.textContent?.trim());

    expect(cardNames()).toEqual([
      'Enfermera 1',
      'Enfermera 2',
      'Enfermera 3',
      'Enfermera 4',
      'Enfermera 5',
      'Enfermera 6',
    ]);

    const directionButton = element.querySelector('.sort-direction') as HTMLButtonElement;
    directionButton.click();
    fixture.detectChanges();

    expect(cardNames()).toEqual([
      'Enfermera 6',
      'Enfermera 5',
      'Enfermera 4',
      'Enfermera 3',
      'Enfermera 2',
      'Enfermera 1',
    ]);

    const nameSortButton = Array.from(element.querySelectorAll('.sort-controls button')).find((btn) =>
      btn.textContent?.trim() === 'Nombre',
    ) as HTMLButtonElement;
    nameSortButton.click();
    fixture.detectChanges();
    expect(cardNames()[0]).toBe('Enfermera 6');

    directionButton.click();
    fixture.detectChanges();
    expect(cardNames()[0]).toBe('Enfermera 1');

    const usernameSortButton = Array.from(element.querySelectorAll('.sort-controls button')).find((btn) =>
      btn.textContent?.trim() === 'Usuario',
    ) as HTMLButtonElement;
    usernameSortButton.click();
    fixture.detectChanges();
    expect(cardNames()[0]).toBe('Enfermera 1');
    expect(directionButton.textContent).toContain('↑ A–Z');

    const inactiveChip = Array.from(element.querySelectorAll('.filter-chip')).find((btn) =>
      btn.textContent?.includes('Inactivos'),
    ) as HTMLButtonElement;
    inactiveChip.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('.nurse-card')).toHaveLength(0);
    expect(element.querySelector('.empty-filtered')?.textContent).toContain(
      'No hay profesionales que coincidan con los filtros actuales.',
    );

    const clearButton = element.querySelector('.clear-filters') as HTMLButtonElement;
    clearButton.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.nurse-card')).toHaveLength(6);
  });

  it('paginates large registries and loads more items on click', async () => {
    fixture.destroy();
    TestBed.resetTestingModule();
    await createFixture();

    const manyNurses = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      name: `Enfermera ${index + 1}`,
      username: `nurse${index + 1}`,
      email: `nurse${index + 1}@example.com`,
      status: 'active',
      profileImage: null,
      createdAt: null,
      updatedAt: null,
    }));
    http.expectOne('http://127.0.0.1:8000/nurse/index?page=1&limit=100').flush(manyNurses);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.nurse-card')).toHaveLength(24);
    expect(element.querySelector('.pagination-info')?.textContent).toContain('24 de 30');

    const showMoreButton = element.querySelector('.pagination-bar button') as HTMLButtonElement;
    showMoreButton.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('.nurse-card')).toHaveLength(30);
    expect(element.querySelector('.pagination-bar button')).toBeNull();
  });
});
