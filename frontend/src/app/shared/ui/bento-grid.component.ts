import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-bento-grid',
  template: '<ng-content />',
  host: { class: 'bento-grid' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BentoGridComponent {}
