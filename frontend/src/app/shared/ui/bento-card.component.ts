import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-bento-card',
  template: '<ng-content />',
  host: {
    class: 'bento-card',
    '[class.bento-card--span-5]': 'span() === 5',
    '[class.bento-card--span-7]': 'span() === 7',
    '[class.bento-card--span-8]': 'span() === 8',
    '[class.bento-card--span-12]': 'span() === 12',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BentoCardComponent {
  readonly span = input<4 | 5 | 7 | 8 | 12>(4);
}
