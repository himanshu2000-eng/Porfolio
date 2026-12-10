import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-terminal',
  template: `
    <div class="terminal">
      <div class="terminal__bar" aria-hidden="true">
        <span></span><span></span><span></span>
        <small>portfolio / terminal</small>
      </div>
      <pre aria-label="Example terminal output"><code>@for (line of lines(); track $index) {
<span>{{ line }}</span>
}</code></pre>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminalComponent {
  readonly lines = input.required<readonly string[]>();
}
