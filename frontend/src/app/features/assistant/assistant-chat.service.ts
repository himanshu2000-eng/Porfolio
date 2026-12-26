import { Injectable, signal } from '@angular/core';

export interface AssistantSource {
  index: number;
  source_id?: string;
  title: string;
  path: string;
  excerpt: string;
  score: number;
  score_kind: string;
}
export interface AssistantResult {
  mode: 'offline_example' | 'live_ai' | 'refusal';
  sources: AssistantSource[];
  retrieved?: AssistantSource[];
  retrieved_count?: number;
  retrieval_ms: number;
  generation_ms?: number;
  first_token_ms?: number;
  input_tokens?: number;
  output_tokens?: number;
  model?: string;
  provider?: string;
  embedding_model?: string;
  embedding_status?: string;
  retrieval_status?: string;
  answer_mode?: 'pending' | 'deterministic' | 'generated' | 'knowledge_gap' | 'unverified';
  answer_status?: string;
  citation_format?: string | null;
  citation_punctuation?: boolean;
  total_ms?: number;
  corpus_version: string;
}
export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  result?: AssistantResult;
  state?: 'streaming' | 'stopped' | 'complete';
}

@Injectable({ providedIn: 'root' })
export class AssistantChatService {
  readonly messages = signal<ChatMessage[]>([]);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly mode = signal<'offline_example' | 'live_ai' | 'unavailable' | ''>('');
  readonly inspect = signal(false);
  private controller: AbortController | null = null;
  private nextId = 1;

  async loadStatus(): Promise<void> {
    try {
      const response = await fetch('/api/v1/ai/status', { cache: 'no-store' });
      if (!response.ok) throw new Error('unavailable');
      const data = (await response.json()) as { mode: 'unavailable' | 'live_ai' };
      this.mode.set(data.mode);
    } catch {
      this.mode.set('unavailable');
    }
  }

  clear(): void {
    this.stop();
    this.messages.set([]);
    this.error.set('');
  }

  stop(): void {
    this.controller?.abort();
    this.controller = null;
    this.busy.set(false);
    this.messages.update((messages) =>
      messages.map((message) =>
        message.state === 'streaming' ? { ...message, state: 'stopped' } : message,
      ),
    );
  }

  async regenerate(): Promise<void> {
    if (this.busy()) return;
    const messages = this.messages();
    const lastUser = [...messages].reverse().find((message) => message.role === 'user');
    if (!lastUser) return;
    this.messages.set(messages.filter((message) => message.id <= lastUser.id));
    await this.send(lastUser.text, true);
  }

  async send(rawQuestion: string, regenerate = false): Promise<void> {
    const question = rawQuestion.trim();
    if (this.busy()) return;
    if (question.length < 3 || question.length > 2000) {
      this.error.set('Enter a question between 3 and 2000 characters.');
      return;
    }
    const history = this.messages()
      .filter((message) => message.state === 'complete' || message.role === 'user')
      .slice(0, regenerate ? -1 : undefined)
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.text.slice(0, 1200) }));
    const userId = regenerate ? null : this.nextId++;
    const replyId = this.nextId++;
    this.messages.update((messages) => [
      ...messages,
      ...(userId ? [{ id: userId, role: 'user' as const, text: question }] : []),
      { id: replyId, role: 'assistant' as const, text: '', state: 'streaming' as const },
    ]);
    this.busy.set(true);
    this.error.set('');
    const controller = new AbortController();
    this.controller = controller;
    const timeout = setTimeout(() => controller.abort(), 65000);
    try {
      const response = await fetch('/api/v1/ai/chat/stream', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history, inspect_retrieval: this.inspect() }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        throw new Error(
          response.status === 429
            ? 'The assistant usage limit has been reached. Please try again later.'
            : 'The assistant backend is unavailable.',
        );
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let done = false;
      while (!done) {
        const next = await reader.read();
        buffer += decoder.decode(next.value, { stream: !next.done }).replace(/\r\n/g, '\n');
        let boundary = buffer.indexOf('\n\n');
        while (boundary >= 0) {
          const frame = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const match = frame.match(/^event: ([a-z]+)\ndata: (.+)$/s);
          if (match?.[1] && match[2]) {
            const payload = JSON.parse(match[2]) as Record<string, unknown>;
            if (match[1] === 'meta') {
              const result = payload as unknown as AssistantResult;
              if (result.mode !== 'refusal') this.mode.set(result.mode);
              this.patch(replyId, { result });
            } else if (match[1] === 'chunk') {
              this.append(replyId, String(payload['text'] ?? ''));
            } else if (match[1] === 'sources') {
              const current = this.messages().find((message) => message.id === replyId);
              if (current?.result)
                this.patch(replyId, {
                  result: { ...current.result, ...payload } as AssistantResult,
                });
            } else if (match[1] === 'model') {
              const current = this.messages().find((message) => message.id === replyId);
              if (current?.result)
                this.patch(replyId, {
                  result: { ...current.result, model: String(payload['model']) },
                });
            } else if (match[1] === 'error') {
              const current = this.messages().find((message) => message.id === replyId);
              if (current?.result)
                this.patch(replyId, {
                  result: {
                    ...current.result,
                    answer_mode: 'unverified',
                    answer_status: String(payload['reason'] ?? 'provider_error'),
                  },
                });
              throw new Error(String(payload['message'] ?? 'The assistant is unavailable.'));
            } else if (match[1] === 'done') {
              const current = this.messages().find((message) => message.id === replyId);
              if (current?.result)
                this.patch(replyId, {
                  result: { ...current.result, ...payload } as AssistantResult,
                });
              done = true;
            }
          }
          boundary = buffer.indexOf('\n\n');
        }
        if (next.done && !done) throw new Error('The assistant stream ended early.');
      }
      this.patch(replyId, { state: 'complete' });
    } catch (reason) {
      if ((reason as Error).name !== 'AbortError')
        this.error.set(
          reason instanceof TypeError
            ? 'The assistant backend is unavailable.'
            : (reason as Error).message || 'The assistant is unavailable.',
        );
      this.patch(replyId, { state: 'stopped' });
    } finally {
      clearTimeout(timeout);
      if (this.controller === controller) {
        this.controller = null;
        this.busy.set(false);
      }
    }
  }

  private patch(id: number, change: Partial<ChatMessage>): void {
    this.messages.update((messages) =>
      messages.map((message) => (message.id === id ? { ...message, ...change } : message)),
    );
  }
  private append(id: number, text: string): void {
    this.messages.update((messages) =>
      messages.map((message) =>
        message.id === id ? { ...message, text: message.text + text } : message,
      ),
    );
  }
}
