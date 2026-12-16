import { NgFor } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { NurseCard } from '../../molecules/nurse-card/nurse-card';
import { Nurse } from '../../models/nurse';

@Component({
  imports: [NgFor, NurseCard],
  selector: 'app-nurse-list-organism',
  styleUrl: './nurse-list.css',
  templateUrl: './nurse-list.html',
})
export class NurseList {
  readonly nurses = input<Nurse[]>([]);
  readonly favorites = input<Set<number>>(new Set());
  readonly favoriteToggled = output<number>();
}
