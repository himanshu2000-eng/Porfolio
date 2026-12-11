import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  input,
  signal,
} from '@angular/core';
import { ApprovedScreenshot } from '../../content/approved-screenshots';
import { ButtonDirective } from '../../shared/ui/button.directive';

@Component({
  selector: 'app-screenshot-gallery',
  imports: [ButtonDirective],
  template: `
    @if (images().length) {
      <ul class="gallery">
        @for (image of images(); track image.src; let index = $index) {
          <li>
            <button
              type="button"
              (click)="open(index)"
              [attr.aria-label]="'Open image: ' + image.alt"
            >
              <img [src]="image.src" [alt]="image.alt" loading="lazy" /><span>{{
                image.caption
              }}</span>
            </button>
          </li>
        }
      </ul>
      <dialog
        #lightbox
        class="lightbox"
        (close)="restoreFocus()"
        aria-label="Project screenshot viewer"
      >
        <div class="lightbox__bar">
          <span>{{ activeIndex() + 1 }} of {{ images().length }}</span>
          <button
            appButton
            variant="text"
            type="button"
            (click)="close()"
            aria-label="Close screenshot viewer"
          >
            ✕
          </button>
        </div>
        @if (activeImage(); as image) {
          <figure>
            <img [src]="image.src" [alt]="image.alt" />
            <figcaption>{{ image.caption }}</figcaption>
          </figure>
        }
        <div class="lightbox__controls">
          <button
            appButton
            variant="outline"
            type="button"
            (click)="previous()"
            [disabled]="activeIndex() === 0"
          >
            Previous
          </button>
          <button
            appButton
            variant="outline"
            type="button"
            (click)="next()"
            [disabled]="activeIndex() === images().length - 1"
          >
            Next
          </button>
        </div>
      </dialog>
    } @else {
      <div class="screenshot-placeholder" role="note">
        <span class="screenshot-placeholder__mark" aria-hidden="true">□</span>
        <strong>No approved screenshots supplied</strong>
        <p>
          Project images will appear only after the owner supplies sanitized files and confirms
          usage rights.
        </p>
      </div>
    }
  `,
  styleUrl: './screenshot-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScreenshotGalleryComponent {
  readonly images = input.required<readonly ApprovedScreenshot[]>();
  readonly activeIndex = signal(0);
  readonly activeImage = () => this.images()[this.activeIndex()];
  @ViewChild('lightbox') private lightbox?: ElementRef<HTMLDialogElement>;
  private opener: HTMLElement | null = null;
  open(index: number): void {
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.activeIndex.set(index);
    this.lightbox?.nativeElement.showModal();
  }
  close(): void {
    this.lightbox?.nativeElement.close();
  }
  previous(): void {
    this.activeIndex.update((value) => Math.max(0, value - 1));
  }
  next(): void {
    this.activeIndex.update((value) => Math.min(this.images().length - 1, value + 1));
  }
  restoreFocus(): void {
    this.opener?.focus();
  }
}
