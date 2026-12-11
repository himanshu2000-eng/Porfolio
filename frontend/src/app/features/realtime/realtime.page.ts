import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ButtonDirective } from '../../shared/ui/button.directive';

const templates = [
  'Hello from the demo.',
  'Can we review the mock update?',
  'The sample task is ready.',
  'Acknowledged in this demo.',
] as const;
type ClientId = 'a' | 'b';
interface DemoMessage {
  id: string;
  sender: ClientId;
  text: string;
  nonce: string;
  delivered: boolean;
  read: boolean;
}
interface ClientView {
  connection: 'connecting' | 'online' | 'offline';
  otherOnline: boolean;
  otherTyping: boolean;
  health: 'waiting' | 'healthy' | 'stale' | 'offline';
  pingRttMs: number | null;
  messageRttMs: number | null;
  selection: string;
  messages: DemoMessage[];
}
interface LogEntry {
  id: number;
  client: ClientId;
  direction: 'sent' | 'received' | 'connection';
  label: string;
  payload: string;
  time: string;
}
type ServerEvent =
  | {
      type: 'hello';
      client: ClientId;
      online: Record<ClientId, boolean>;
      messages: DemoMessage[];
      templates: string[];
    }
  | { type: 'presence'; client: ClientId; online: boolean }
  | { type: 'message'; message: DemoMessage }
  | { type: 'receipt'; message_id: string; kind: 'delivered' | 'read'; by: ClientId }
  | { type: 'typing'; from: ClientId; active: boolean }
  | { type: 'pong'; nonce: string }
  | { type: 'duplicate'; nonce: string; message_id: string }
  | { type: 'error'; code: string };

const initial = (): ClientView => ({
  connection: 'offline',
  otherOnline: false,
  otherTyping: false,
  health: 'offline',
  pingRttMs: null,
  messageRttMs: null,
  selection: templates[0],
  messages: [],
});

@Component({
  selector: 'app-realtime-page',
  imports: [RouterLink, ButtonDirective],
  template: `
    <main id="main" class="realtime container">
      <nav aria-label="Breadcrumb"><a routerLink="/lab">← Engineering Lab</a></nav>
      <header class="realtime__hero">
        <p class="eyebrow">ENGINEERING LAB / REAL-TIME CHANNEL</p>
        <h1>Two clients. One live room.</h1>
        <p>
          Send fixed synthetic messages through two independent WebSocket connections. Watch
          presence, acknowledgements, read state and connection health as the server broadcasts
          events.
        </p>
        <div class="realtime__notice" role="note">
          <strong>Portfolio demo · synthetic data.</strong> This isolated room has no connection to
          Cloakroom or other production infrastructure. Disconnect simulates a local transport loss;
          it does not simulate network latency.
        </div>
      </header>
      @if (startupError()) {
        <div class="realtime__error" role="alert">
          <p>{{ startupError() }}</p>
          <button appButton type="button" (click)="start()">Retry session</button>
        </div>
      }
      <div class="realtime__grid">
        @for (client of ids; track client) {
          <section class="realtime__client" [attr.aria-labelledby]="'client-' + client + '-title'">
            <header class="realtime__client-head">
              <div>
                <p class="eyebrow">VIRTUAL CLIENT {{ client.toUpperCase() }}</p>
                <h2 [id]="'client-' + client + '-title'">
                  {{ client === 'a' ? 'Client A' : 'Client B' }}
                </h2>
              </div>
              <span class="realtime__connection" [attr.data-state]="view(client).connection">{{
                view(client).connection
              }}</span>
            </header>
            <div class="realtime__telemetry">
              <p><strong>Peer:</strong> {{ view(client).otherOnline ? 'online' : 'offline' }}</p>
              <p><strong>Health:</strong> {{ view(client).health }}</p>
              <p>
                <strong>Measured ping RTT:</strong>
                {{ view(client).pingRttMs === null ? 'waiting' : view(client).pingRttMs + ' ms' }}
              </p>
              <p>
                <strong>Measured message echo RTT:</strong>
                {{
                  view(client).messageRttMs === null ? 'waiting' : view(client).messageRttMs + ' ms'
                }}
              </p>
            </div>
            <div
              class="realtime__messages"
              aria-live="polite"
              [attr.aria-label]="'Messages for client ' + client.toUpperCase()"
            >
              @for (message of view(client).messages; track message.id) {
                <div
                  class="realtime__message"
                  [class.realtime__message--own]="message.sender === client"
                >
                  <span>{{ message.sender === client ? 'You' : 'Peer' }}</span>
                  <p>{{ message.text }}</p>
                  @if (message.sender === client) {
                    <small>{{
                      message.read ? 'Read' : message.delivered ? 'Delivered' : 'Sent'
                    }}</small>
                  } @else if (!message.read) {
                    <button
                      type="button"
                      appButton
                      variant="text"
                      size="small"
                      [disabled]="view(client).connection !== 'online'"
                      (click)="markRead(client, message.id)"
                    >
                      Mark read
                    </button>
                  } @else {
                    <small>Read</small>
                  }
                </div>
              } @empty {
                <p class="realtime__empty">No messages yet. Send a sample from either client.</p>
              }
              @if (view(client).otherTyping) {
                <p class="realtime__typing" role="status">Peer is typing…</p>
              }
            </div>
            <div class="realtime__actions">
              <label [for]="'template-' + client">Synthetic message</label>
              <select
                appField
                [id]="'template-' + client"
                [value]="view(client).selection"
                (change)="selectTemplate(client, value($event))"
              >
                @for (template of templates; track template) {
                  <option [value]="template">{{ template }}</option>
                }
              </select>
              <div>
                <button
                  appButton
                  type="button"
                  [disabled]="view(client).connection !== 'online'"
                  (click)="sendMessage(client)"
                >
                  Send from {{ client.toUpperCase() }}
                </button>
                <button
                  appButton
                  variant="outline"
                  type="button"
                  [disabled]="view(client).connection !== 'online'"
                  (click)="showTyping(client)"
                >
                  Show typing
                </button>
              </div>
              <div>
                <button
                  appButton
                  variant="text"
                  type="button"
                  [disabled]="view(client).connection !== 'online'"
                  (click)="disconnect(client)"
                >
                  Simulate connection loss
                </button>
                <button
                  appButton
                  variant="outline"
                  type="button"
                  [disabled]="view(client).connection !== 'offline' || !sessionReady()"
                  (click)="connect(client)"
                >
                  Reconnect {{ client.toUpperCase() }}
                </button>
              </div>
            </div>
          </section>
        }
      </div>
      <section class="realtime__explain" aria-labelledby="latency-title">
        <h2 id="latency-title">What the measurements mean</h2>
        <p>
          Ping RTT measures elapsed time on this browser from sending a WebSocket ping payload to
          receiving the server's pong. Message echo RTT measures sending a message payload until
          this same client receives its server broadcast. These are live observations for this demo
          session, including browser and server processing. The forced disconnect is a controlled
          local action, not a network model. No latency value is simulated.
        </p>
      </section>
      <section class="realtime__log" aria-labelledby="log-title">
        <div class="realtime__log-head">
          <div>
            <p class="eyebrow">EVENT STREAM</p>
            <h2 id="log-title">WebSocket payloads</h2>
          </div>
          <button appButton variant="text" type="button" (click)="clearLog()">Clear log</button>
        </div>
        <p>
          Newest events first. Payloads are limited to synthetic demo content and connection
          metadata.
        </p>
        <ol>
          @for (entry of log(); track entry.id) {
            <li>
              <div>
                <strong
                  >{{ entry.client.toUpperCase() }} · {{ entry.direction }} ·
                  {{ entry.label }}</strong
                ><time>{{ entry.time }}</time>
              </div>
              <pre>{{ entry.payload }}</pre>
            </li>
          } @empty {
            <li>No events yet.</li>
          }
        </ol>
      </section>
    </main>
  `,
  styleUrl: './realtime.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RealtimePage implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  readonly ids: readonly ClientId[] = ['a', 'b'];
  readonly templates = templates;
  readonly sessionReady = signal(false);
  readonly startupError = signal('');
  readonly views = signal<Record<ClientId, ClientView>>({ a: initial(), b: initial() });
  readonly log = signal<LogEntry[]>([]);
  private readonly sockets: Partial<Record<ClientId, WebSocket>> = {};
  private readonly pingTimes: Record<ClientId, Map<string, number>> = {
    a: new Map(),
    b: new Map(),
  };
  private readonly messageTimes: Record<ClientId, Map<string, number>> = {
    a: new Map(),
    b: new Map(),
  };
  private readonly lastPong: Record<ClientId, number> = { a: 0, b: 0 };
  private readonly typingTimers: Partial<Record<ClientId, ReturnType<typeof setTimeout>>> = {};
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private nextLogId = 0;
  private destroyed = false;
  ngOnInit(): void {
    void this.start();
  }
  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    for (const client of this.ids) {
      if (this.typingTimers[client]) clearTimeout(this.typingTimers[client]);
      this.sockets[client]?.close();
    }
  }
  view(client: ClientId): ClientView {
    return this.views()[client];
  }
  value(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }
  selectTemplate(client: ClientId, selection: string): void {
    this.patch(client, { selection });
  }
  clearLog(): void {
    this.log.set([]);
  }
  private patch(client: ClientId, changes: Partial<ClientView>): void {
    this.views.update((views) => ({ ...views, [client]: { ...views[client], ...changes } }));
  }
  private record(
    client: ClientId,
    direction: LogEntry['direction'],
    label: string,
    payload: unknown,
  ): void {
    const entry: LogEntry = {
      id: ++this.nextLogId,
      client,
      direction,
      label,
      payload: JSON.stringify(payload, null, 2),
      time: new Date().toLocaleTimeString(),
    };
    this.log.update((entries) => [entry, ...entries].slice(0, 80));
  }
  async start(): Promise<void> {
    this.startupError.set('');
    try {
      await firstValueFrom(
        this.http.post('/api/v1/realtime/session', {}, { withCredentials: true }),
      );
      if (this.destroyed) return;
      this.sessionReady.set(true);
      this.connect('a');
      this.connect('b');
      this.heartbeatTimer ??= setInterval(() => this.heartbeat(), 12000);
    } catch {
      this.startupError.set('Could not start the live room. Check the connection and try again.');
    }
  }
  connect(client: ClientId): void {
    if (!this.sessionReady() || this.view(client).connection !== 'offline') return;
    this.patch(client, { connection: 'connecting', health: 'waiting', otherTyping: false });
    const url = `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/api/v1/realtime/ws/${client}`;
    const socket = new WebSocket(url);
    this.sockets[client] = socket;
    socket.onopen = () => {
      this.patch(client, { connection: 'online' });
      this.record(client, 'connection', 'open', { status: 'connected' });
      this.ping(client);
    };
    socket.onmessage = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as ServerEvent;
        this.record(client, 'received', payload.type, payload);
        this.handle(client, payload);
      } catch {
        this.record(client, 'connection', 'invalid payload', {});
      }
    };
    socket.onclose = (event) => {
      if (this.destroyed || this.sockets[client] !== socket) return;
      this.patch(client, { connection: 'offline', health: 'offline', otherTyping: false });
      this.pingTimes[client].clear();
      this.messageTimes[client].clear();
      this.record(client, 'connection', 'closed', { code: event.code, reason: event.reason });
    };
    socket.onerror = () => this.record(client, 'connection', 'transport error', {});
  }
  disconnect(client: ClientId): void {
    this.sockets[client]?.close(4000, 'Local demo disconnect');
  }
  private send(client: ClientId, payload: object): void {
    const socket = this.sockets[client];
    if (socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify(payload));
    this.record(client, 'sent', (payload as { type: string }).type, payload);
  }
  sendMessage(client: ClientId): void {
    const nonce = crypto.randomUUID().replaceAll('-', '');
    this.messageTimes[client].set(nonce, performance.now());
    this.send(client, { type: 'message', nonce, text: this.view(client).selection });
  }
  markRead(client: ClientId, messageId: string): void {
    this.send(client, { type: 'read', message_id: messageId });
  }
  showTyping(client: ClientId): void {
    this.send(client, { type: 'typing', active: true });
    if (this.typingTimers[client]) clearTimeout(this.typingTimers[client]);
    this.typingTimers[client] = setTimeout(
      () => this.send(client, { type: 'typing', active: false }),
      1800,
    );
  }
  private ping(client: ClientId): void {
    if (this.sockets[client]?.readyState !== WebSocket.OPEN) return;
    const nonce = crypto.randomUUID().replaceAll('-', '');
    this.pingTimes[client].set(nonce, performance.now());
    this.send(client, { type: 'ping', nonce });
  }
  private heartbeat(): void {
    for (const client of this.ids) {
      if (this.view(client).connection !== 'online') continue;
      if (this.lastPong[client] && performance.now() - this.lastPong[client] > 30000)
        this.patch(client, { health: 'stale' });
      this.ping(client);
    }
  }
  private handle(client: ClientId, event: ServerEvent): void {
    switch (event.type) {
      case 'hello':
        this.patch(client, {
          messages: event.messages,
          otherOnline: event.online[client === 'a' ? 'b' : 'a'],
        });
        for (const message of event.messages)
          if (message.sender !== client && !message.delivered)
            this.send(client, { type: 'delivered', message_id: message.id });
        break;
      case 'presence':
        if (event.client !== client)
          this.patch(client, {
            otherOnline: event.online,
            otherTyping: event.online ? this.view(client).otherTyping : false,
          });
        break;
      case 'message': {
        const messages = this.view(client).messages;
        if (!messages.some((item) => item.id === event.message.id))
          this.patch(client, { messages: [...messages, event.message] });
        if (event.message.sender !== client)
          this.send(client, { type: 'delivered', message_id: event.message.id });
        else {
          const started = this.messageTimes[client].get(event.message.nonce);
          if (started !== undefined) {
            this.patch(client, { messageRttMs: Math.round(performance.now() - started) });
            this.messageTimes[client].delete(event.message.nonce);
          }
        }
        break;
      }
      case 'receipt':
        this.patch(client, {
          messages: this.view(client).messages.map((message) =>
            message.id === event.message_id
              ? { ...message, delivered: true, read: message.read || event.kind === 'read' }
              : message,
          ),
        });
        break;
      case 'typing':
        if (event.from !== client) this.patch(client, { otherTyping: event.active });
        break;
      case 'pong': {
        const started = this.pingTimes[client].get(event.nonce);
        if (started !== undefined) {
          this.patch(client, {
            pingRttMs: Math.round(performance.now() - started),
            health: 'healthy',
          });
          this.lastPong[client] = performance.now();
          this.pingTimes[client].delete(event.nonce);
        }
        break;
      }
      case 'duplicate':
        this.messageTimes[client].delete(event.nonce);
        break;
      case 'error':
        this.startupError.set(`Server rejected an event: ${event.code}.`);
        break;
    }
  }
}
