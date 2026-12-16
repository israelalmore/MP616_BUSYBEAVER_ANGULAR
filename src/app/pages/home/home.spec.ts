import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('renders the illustration, navigation links, and quick access cards', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const illustration = element.querySelector('img') as HTMLImageElement;

    expect(illustration.getAttribute('src')).toBe('/assets/images/inicio-hero.webp');
    expect(illustration.alt).toBe(
      'Ilustración de una enfermera y el castor Busy Beaver gestionando datos sanitarios con gráficos en pantalla',
    );
    expect(illustration.getAttribute('width')).toBe('407');
    expect(illustration.getAttribute('height')).toBe('299');
    expect(element.querySelector('svg[role="img"]')).toBeTruthy();
    expect(Array.from(element.querySelectorAll('nav a')).map((link) => link.getAttribute('href'))).toEqual([
      '/registry',
      '/search',
      '/login',
    ]);
    expect(element.querySelectorAll('.quick-card')).toHaveLength(3);
  });

  it('navigates to /search with the entered query from the integrated search bar', async () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('#home-search-query') as HTMLInputElement;
    input.value = 'Elena';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form.hero-search').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith(['/search'], {
      queryParams: { q: 'Elena' },
    });
  });
});
