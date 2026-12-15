import { computed, Directive, input } from '@angular/core';

@Directive({
  selector: '[appStatusBadge]',
  host: {
    '[class.status-badge]': 'true',
    '[class.is-active]': 'isActive()',
    '[class.is-inactive]': '!isActive()',
  },
})
export class StatusBadgeDirective {
  readonly status = input<string | undefined>(undefined, { alias: 'appStatusBadge' });
  protected readonly isActive = computed(() => this.status()?.trim().toLowerCase() === 'active');
}
