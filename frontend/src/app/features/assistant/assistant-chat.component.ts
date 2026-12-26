import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssistantChatService } from './assistant-chat.service';

export function markdown(value: string): string {
  const codeBlocks: string[] = [];
  const escaped = value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const withBlocks = escaped.replace(
    /```(?:[a-zA-Z0-9+-]{0,30})\n([\s\S]*?)```/g,
    (_match, code: string) => {
      const index = codeBlocks.push(`<pre><code>${code}</code></pre>`) - 1;
      return `\u0001${index}\u0002`;
    },
  );
  return withBlocks
    .replace(/\[([^\]]{1,80})\]\((\/[a-zA-Z0-9/#-]{0,120})\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]{1,120})`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>')
    .replace(/\u0001(\d+)\u0002/g, (_match, index: string) => codeBlocks[Number(index)] ?? '');
}

@Component({
  selector: 'app-assistant-chat',
  imports: [RouterLink],
  template: `
    <section class="chat" aria-label="Himanshu AI conversation">
      <div class="chat__status" role="status">
        @if (chat.mode() === 'live_ai') {
          Live grounded AI
        } @else if (chat.mode() === 'offline_example') {
          AI unavailable · approved source explorer only
        } @else if (chat.mode() === 'unavailable') {
          AI assistant unavailable until configured
        } @else {
          Checking assistant availability…
        }
      </div>
      <div class="chat__history" role="log" aria-live="polite" aria-label="Conversation">
        @for (message of chat.messages(); track message.id) {
          <article class="chat__message" [class.chat__message--user]="message.role === 'user'">
            <strong>{{ message.role === 'user' ? 'You' : 'Himanshu AI' }}</strong>
            @if (message.text) {
              <div class="chat__text" [innerHTML]="render(message.text)"></div>
            } @else if (message.state === 'streaming') {
              <p class="chat__thinking">Searching approved sources…</p>
            }
            @if (message.result; as result) {
              @if (result.sources.length) {
                <ol class="chat__sources" aria-label="Cited sources">
                  @for (source of result.sources; track source.index) {
                    <li>
                      <a [routerLink]="source.path">[{{ source.index }}] {{ source.title }}</a>
                    </li>
                  }
                </ol>
              }
              @if (showInspector() && chat.inspect()) {
                <details class="chat__inspector">
                  <summary>
                    RAG inspector ·
                    {{ result.retrieved_count ?? result.retrieved?.length ?? 0 }} retrieved chunks
                  </summary>
                  <p>
                    Retrieval: {{ result.retrieval_ms }} ms · Generation:
                    {{ result.generation_ms ?? 'unavailable' }} ms · Total:
                    {{ result.total_ms ?? 'unavailable' }} ms
                  </p>
                  <p>
                    Model: {{ result.model ?? 'unavailable' }} · Embedding:
                    {{ result.embedding_status ?? 'unavailable' }} · First token:
                    {{ result.first_token_ms ?? 'unavailable' }} ms
                  </p>
                  <p>
                    Input tokens: {{ result.input_tokens ?? 'unavailable' }} · Output tokens:
                    {{ result.output_tokens ?? 'unavailable' }}
                  </p>
                  <p>
                    Retrieval: {{ result.retrieval_status ?? 'pending' }} · Answer:
                    {{ result.answer_mode ?? 'pending' }} · Validation:
                    {{ result.answer_status ?? 'pending' }}
                  </p>
                  @for (source of result.retrieved ?? []; track source.index) {
                    <article>
                      <h3>{{ source.title }}</h3>
                      <p>
                        {{ source.score_kind }}: {{ source.score }} ·
                        <a [routerLink]="source.path">Open source</a>
                      </p>
                      <blockquote>{{ source.excerpt }}</blockquote>
                    </article>
                  } @empty {
                    <p>No matching public excerpt was returned.</p>
                  }
                </details>
              }
              @if (message.state === 'complete' && message.text) {
                <button type="button" class="chat__quiet" (click)="copy(message.text)">
                  Copy response
                </button>
              }
            }
          </article>
        } @empty {
          <p class="chat__empty">
            Ask about approved profile facts, skills or the portfolio’s engineering labs.
          </p>
          <div class="chat__suggestions">
            @for (item of starters; track item) {
              <button type="button" (click)="submit(item)">{{ item }}</button>
            }
          </div>
        }
      </div>
      @if (chat.error()) {
        <p class="chat__error" role="alert">{{ chat.error() }}</p>
      }
      <form class="chat__form" (submit)="submitDraft($event)">
        <label for="chat-question-{{ id() }}">Question</label>
        <textarea
          #questionBox
          [id]="'chat-question-' + id()"
          rows="2"
          maxlength="2000"
          [value]="draft()"
          (input)="draft.set(value($event))"
          (keydown)="keyDown($event)"
          placeholder="Ask Himanshu AI about approved portfolio information"
        ></textarea>
        <div class="chat__actions">
          <button type="submit" [disabled]="chat.busy()">
            {{ chat.busy() ? 'Responding…' : 'Ask assistant' }}
          </button>
          @if (chat.busy()) {
            <button type="button" (click)="chat.stop()">Stop generation</button>
          }
          @if (chat.messages().length && !chat.busy()) {
            <button type="button" (click)="chat.regenerate()">Regenerate response</button>
          }
          <button type="button" (click)="chat.clear()">Clear conversation</button>
        </div>
      </form>
      @if (showInspector()) {
        <label class="chat__inspect"
          ><input
            type="checkbox"
            [checked]="chat.inspect()"
            (change)="chat.inspect.set(checked($event))"
          />
          Show RAG inspector</label
        >
      }
      <p class="chat__privacy">
        Himanshu AI is a portfolio assistant, not Himanshu. It uses approved public knowledge only.
        Do not enter private data.
      </p>
    </section>
  `,
  styleUrl: './assistant-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantChatComponent {
  readonly chat = inject(AssistantChatService);
  readonly id = input.required<string>();
  readonly showInspector = input(false);
  readonly starters = [
    'What are Himanshu’s technical skills?',
    'Tell me about Himanshu.',
    'What accounting systems has he worked with?',
    'Does Himanshu have mobile application experience?',
    'How can I contact Himanshu?',
    'What can I try in the engineering lab?',
    'What is known about the professional case studies?',
  ] as const;
  readonly draft = signal('');
  @ViewChild('questionBox') questionBox?: ElementRef<HTMLTextAreaElement>;
  readonly render = markdown;
  value(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }
  checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
  keyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.submit(this.draft());
    }
  }
  submitDraft(event: Event): void {
    event.preventDefault();
    this.submit(this.draft());
  }
  submit(question: string): void {
    this.draft.set('');
    void this.chat.send(question);
  }
  async copy(text: string): Promise<void> {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
    } catch {
      this.chat.error.set('Copy is unavailable in this browser.');
    }
  }
  focus(): void {
    this.questionBox?.nativeElement.focus();
  }
}
