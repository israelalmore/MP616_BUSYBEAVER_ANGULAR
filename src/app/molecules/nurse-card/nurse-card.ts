import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../atoms/icon/icon';
import { Image } from '../../atoms/image/image';
import { StatusBadgeDirective } from '../../core/status-badge.directive';
import { Nurse } from '../../models/nurse';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Image, RouterLink, StatusBadgeDirective],
  selector: 'app-nurse-card',
  styleUrl: './nurse-card.css',
  templateUrl: './nurse-card.html',
})
export class NurseCard {
  readonly nurse = input.required<Nurse>();
  readonly compact = input(false);
  readonly favorite = input(false);
  readonly favoriteToggled = output<number>();

  protected initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
