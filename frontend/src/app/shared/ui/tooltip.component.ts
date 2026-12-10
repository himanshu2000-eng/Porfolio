import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

let nextTooltipId = 0;

@Component({
  selector: 'app-tooltip',
  template: `
    <span class="ui-tooltip">
      <button
        class="ui-tooltip__trigger"
        type="button"
        [attr.aria-label]="label()"
        [attr.aria-describedby]="visible() ? tooltipId : null"
        (mouseenter)="hovered.set(true)"
        (mouseleave)="hovered.set(false)"
        (focus)="focused.set(true)"
        (blur)="focused.set(false)"
      >
        i
      </button>
      @if (visible()) {
        <span class="ui-tooltip__bubble" role="tooltip" [id]="tooltipId">{{ text() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipComponent {
  readonly text = input.required<string>();
  readonly label = input('More information');
  readonly hovered = signal(false);
  readonly focused = signal(false);
  readonly visible = computed(() => this.hovered() || this.focused());
  readonly tooltipId = `tooltip-${++nextTooltipId}`;
}
