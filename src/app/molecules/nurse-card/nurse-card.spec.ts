import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Nurse } from '../../models/nurse';
import { NurseCard } from './nurse-card';

describe('NurseCard', () => {
  let component: NurseCard;
  let fixture: ComponentFixture<NurseCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NurseCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NurseCard);
    fixture.componentRef.setInput(
      'nurse',
      new Nurse({
        id: 1,
        name: 'Enfermera Uno',
        username: 'nurse1',
        email: null,
        status: null,
        profileImage: null,
        createdAt: null,
        updatedAt: null,
      }),
    );
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows initials when the nurse has no profile picture', () => {
    expect(fixture.nativeElement.querySelector('app-image span')?.textContent).toBe('EU');
  });

  it('links to the nurse detail profile', () => {
    const link = fixture.nativeElement.querySelector('.profile-link') as HTMLAnchorElement | null;
    expect(link?.getAttribute('href')).toBe('/nurse/1');
  });
});
