import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  selector: 'app-image',
  styleUrl: './image.css',
  templateUrl: './image.html',
})
export class Image {
  readonly initials = input('??');
  readonly src = input<string | null | undefined>(null);
  readonly alt = input('');

  private readonly failedSrc = signal<string | null>(null);
  protected readonly normalizedSrc = computed(() => this.src()?.trim() || null);
  protected readonly showImage = computed(
    () => this.normalizedSrc() !== null && this.failedSrc() !== this.normalizedSrc(),
  );

  protected handleImageError(): void {
    this.failedSrc.set(this.normalizedSrc());
  }
}
