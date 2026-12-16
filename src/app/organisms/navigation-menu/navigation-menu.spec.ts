import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { NavigationMenu } from './navigation-menu';

describe('NavigationMenu', () => {
  let component: NavigationMenu;
  let fixture: ComponentFixture<NavigationMenu>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavigationMenu],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NavigationMenu);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows Mi perfil link only when a nurse is logged in', () => {
    const auth = TestBed.inject(AuthService);
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('a[href="/profile"]')).toBeNull();

    auth.setSession('nurse1', 7);
    fixture.detectChanges();

    expect(element.querySelector('a[href="/profile"]')?.textContent).toContain('Mi perfil');
  });
});
