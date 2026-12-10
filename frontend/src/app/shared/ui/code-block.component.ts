import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ButtonDirective } from './button.directive';

@Component({
  selector: 'app-code-block',
  imports: [ButtonDirective],
  template: `
    <div class="code-block">
      <div class="code-block__bar">
        <span>{{ language() }}</span>
        <button appButton variant="text" size="small" type="button" (click)="copy()">
          {{ copyLabel() }}
        </button>
      </div>
      <pre><code>{{ code() }}</code></pre>
      <span class="sr-only" aria-live="polite">{{ copyAnnouncement() }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlockComponent {
  readonly code = input.required<string>();
  readonly language = input('text');
  readonly copyLabel = signal('Copy');
  readonly copyAnnouncement = signal('');

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.code());
      this.copyLabel.set('Copied');
      this.copyAnnouncement.set('Code copied to clipboard');
    } catch {
      this.copyLabel.set('Unavailable');
      this.copyAnnouncement.set('Clipboard access is unavailable');
    }
  }
}
