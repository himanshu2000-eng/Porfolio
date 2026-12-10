import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  template: `
    <div class="loading-skeleton" role="status" aria-label="Loading preview">
      <span class="loading-skeleton__bar"></span>
      <span class="loading-skeleton__bar"></span>
      <span class="loading-skeleton__bar"></span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingSkeletonComponent {}
