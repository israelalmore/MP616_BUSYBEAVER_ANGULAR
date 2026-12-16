import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Nurse } from '../../models/nurse';
import { NurseCard } from './nurse-card';

describe('NurseCard', () => {
  let component: NurseCard;
  let fixture: ComponentFixture<NurseCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NurseCard],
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
});
