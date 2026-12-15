import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantChatService } from './assistant-chat.service';
import { AssistantChatComponent } from './assistant-chat.component';

@Component({
  selector: 'app-assistant-page',
  imports: [RouterLink, AssistantChatComponent],
  template: `
    <main id="main" class="assistant-page container">
      <nav aria-label="Breadcrumb"><a routerLink="/lab">← Engineering Lab</a></nav>
      <header>
        <p class="eyebrow">ENGINEERING LAB / GROUNDED RETRIEVAL</p>
        <h1>Himanshu AI.<br /><span>Ask and inspect the evidence.</span></h1>
        <p>
          Ask questions about approved public portfolio information. The optional inspector shows
          actual retrieved excerpts and measured pipeline stages when available.
        </p>
      </header>
      <app-assistant-chat id="lab" [showInspector]="true" />
      <p class="assistant-page__foot">
        Professional project narratives and resume content remain unavailable until approved for the
        public knowledge base.
      </p>
    </main>
  `,
  styleUrl: './assistant.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantPage {
  private readonly assistant = inject(AssistantChatService);
  constructor() {
    void this.assistant.loadStatus();
  }
}
