import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-error-state',
  template: `
    <div class="state-panel state-panel--error" role="alert">
      <span class="state-panel__symbol" aria-hidden="true">!</span>
      <h3>{{ title() }}</h3>
      <p>{{ message() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
}
