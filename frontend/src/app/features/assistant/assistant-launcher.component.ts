import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantChatService } from './assistant-chat.service';
import { AssistantChatComponent } from './assistant-chat.component';

@Component({
  selector: 'app-assistant-launcher',
  imports: [AssistantChatComponent, RouterLink],
  template: `
    <aside class="assistant-launcher" (keydown.escape)="close()">
      @if (open()) {
        <section
          class="assistant-launcher__window"
          role="dialog"
          aria-label="Himanshu AI portfolio assistant"
          aria-modal="false"
        >
          <header>
            <strong>Himanshu AI</strong>
            <div>
              <a routerLink="/lab/assistant" (click)="close()">Full screen</a
              ><button type="button" (click)="close()" aria-label="Close Himanshu AI">×</button>
            </div>
          </header>
          <app-assistant-chat #chatBox id="floating" />
        </section>
      }
      <button
        #launcher
        type="button"
        class="assistant-launcher__button"
        [attr.aria-expanded]="open()"
        aria-label="Open Himanshu AI"
        (click)="toggle()"
      >
        ✳ <span>Himanshu AI</span>
      </button>
    </aside>
  `,
  styleUrl: './assistant-launcher.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantLauncherComponent {
  private readonly assistant = inject(AssistantChatService);
  readonly open = signal(false);
  @ViewChild('chatBox') chatBox?: AssistantChatComponent;
  @ViewChild('launcher') launcher?: { nativeElement: HTMLButtonElement };
  toggle(): void {
    this.open.update((value) => !value);
    if (this.open()) {
      void this.assistant.loadStatus();
      setTimeout(() => this.chatBox?.focus());
    }
  }
  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    setTimeout(() => this.launcher?.nativeElement.focus());
  }
}
