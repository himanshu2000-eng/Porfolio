import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, input } from '@angular/core';
import { ButtonDirective } from './button.directive';

let nextDialogId = 0;

@Component({
  selector: 'app-dialog',
  imports: [ButtonDirective],
  template: `
    <dialog
      #dialogElement
      class="ui-dialog"
      [attr.aria-labelledby]="titleId"
      (close)="restoreFocus()"
    >
      <div class="ui-dialog__header">
        <span class="eyebrow">Engineering Lab</span>
        <button
          appButton
          variant="text"
          size="small"
          type="button"
          aria-label="Close dialog"
          (click)="close()"
        >
          ✕
        </button>
      </div>
      <h2 [id]="titleId">{{ title() }}</h2>
      <div class="ui-dialog__content"><ng-content /></div>
      <div class="ui-dialog__footer">
        <button appButton type="button" (click)="close()">Got it</button>
      </div>
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogComponent {
  @ViewChild('dialogElement', { static: true })
  private dialogElement!: ElementRef<HTMLDialogElement>;
  readonly title = input.required<string>();
  readonly titleId = `dialog-title-${++nextDialogId}`;
  private previouslyFocused: HTMLElement | null = null;

  open(): void {
    this.previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.dialogElement.nativeElement.showModal();
  }

  close(): void {
    this.dialogElement.nativeElement.close();
  }

  restoreFocus(): void {
    this.previouslyFocused?.focus();
  }
}
