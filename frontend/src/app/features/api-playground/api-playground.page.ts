import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiEndpoints, ApiEndpoint, ApiMethod, ApiPreset } from './api-catalog';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { FieldDirective } from '../../shared/ui/field.directive';

interface OpenApiOperation {
  summary?: string;
  description?: string;
  parameters?: { name: string; in: string; required?: boolean }[];
  responses?: Record<string, unknown>;
  requestBody?: unknown;
}
interface OpenApiDocument {
  openapi: string;
  info: { title: string; version: string; description?: string };
  paths: Record<string, Record<string, OpenApiOperation>>;
}
interface PreparedRequest {
  readonly path: string;
  readonly method: ApiMethod;
  readonly headers: Record<string, string>;
  readonly body?: string;
}
interface ApiResult {
  readonly status: number;
  readonly statusText: string;
  readonly elapsedMs: number;
  readonly body: unknown;
  readonly headers: readonly { name: string; value: string }[];
  readonly method: ApiMethod;
  readonly path: string;
}

const defaultHeaders =
  '{\n  "Accept": "application/json",\n  "Content-Type": "application/json"\n}';

@Component({
  selector: 'app-api-playground-page',
  imports: [RouterLink, ButtonDirective, FieldDirective],
  template: `
    <main id="main" class="api-lab container">
      <nav aria-label="Breadcrumb"><a routerLink="/lab">← Engineering Lab</a></nav>
      <header class="api-lab__hero">
        <p class="eyebrow">ENGINEERING LAB / API PLAYGROUND</p>
        <h1>Make the request.<br /><span>Inspect the system.</span></h1>
        <p>
          Run real requests against a fixed catalog of portfolio-owned endpoints. Explore
          pagination, validation, safe errors and a separate synthetic accounting session.
        </p>
        <div class="api-lab__notice" role="note">
          <strong>Portfolio demo · synthetic data.</strong> This client cannot choose an arbitrary
          host or route. Accounting requests use only your temporary cookie session. Never enter
          real personal or business data.
        </div>
      </header>
      <div class="api-lab__layout">
        <aside class="api-lab__explorer" aria-labelledby="explorer-title">
          <p class="eyebrow">01 / ENDPOINT EXPLORER</p>
          <h2 id="explorer-title">Endpoints</h2>
          <nav aria-label="API endpoint explorer">
            @for (group of groups; track group) {
              <h3>{{ group }}</h3>
              @for (item of endpoints; track item.id) {
                @if (item.group === group) {
                  <button
                    type="button"
                    [class.api-lab__endpoint--selected]="item.id === endpoint().id"
                    [attr.aria-current]="item.id === endpoint().id ? 'true' : null"
                    (click)="choose(item)"
                  >
                    <span [attr.data-method]="item.method">{{ item.method }}</span>{{ item.title }}
                  </button>
                }
              }
            }
          </nav>
        </aside>
        <div class="api-lab__workspace">
          <section class="api-lab__panel" aria-labelledby="request-title">
            <div class="api-lab__panel-head">
              <div>
                <p class="eyebrow">02 / REQUEST BUILDER</p>
                <h2 id="request-title">{{ endpoint().title }}</h2>
                <p>{{ endpoint().description }}</p>
              </div>
            </div>
            <div class="api-lab__method-row">
              <label for="method-select">HTTP method</label
              ><select
                id="method-select"
                class="ui-field"
                [value]="endpoint().method"
                (change)="chooseMethod(value($event))"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option></select
              ><code>{{ previewPath() }}</code>
            </div>
            @if (endpoint().needsSession) {
              <p class="api-lab__tip">
                Requires an accounting session. Run “Start accounting session” first. Your HttpOnly
                cookie is sent by the browser and never displayed here.
              </p>
            }
            @if (endpoint().documentId) {
              <label class="api-lab__field"
                >Document ID<input
                  appField
                  type="number"
                  min="1"
                  max="40"
                  [value]="documentId()"
                  (input)="documentId.set(value($event))"
              /></label>
            }
            <label class="api-lab__field"
              >Example request preset<select
                class="ui-field"
                [value]="presetName()"
                (change)="choosePreset(value($event))"
              >
                @for (preset of endpoint().presets; track preset.name) {
                  <option [value]="preset.name">{{ preset.name }}</option>
                }
              </select></label
            >
            @if (endpoint().queryKeys.length) {
              <label class="api-lab__field"
                >Query parameters · JSON<textarea
                  appField
                  spellcheck="false"
                  rows="4"
                  [value]="queryText()"
                  (input)="queryText.set(value($event))"
                ></textarea>
              </label>
            }
            <label class="api-lab__field"
              >Request headers · JSON<textarea
                appField
                spellcheck="false"
                rows="4"
                [value]="headersText()"
                (input)="headersText.set(value($event))"
              ></textarea>
            </label>
            @if (endpoint().method === 'POST') {
              <label class="api-lab__field"
                >Request body · JSON<textarea
                  appField
                  spellcheck="false"
                  rows="8"
                  [value]="bodyText()"
                  (input)="bodyText.set(value($event))"
                ></textarea>
              </label>
            } @else {
              <p class="api-lab__no-body">GET requests have no body.</p>
            }
            <button appButton type="button" [disabled]="executing()" (click)="execute()">
              {{ executing() ? 'Sending request…' : 'Execute request' }}
            </button>
            @if (inputError()) {
              <p class="api-lab__error" role="alert">{{ inputError() }}</p>
            }
          </section>
          <section class="api-lab__panel" aria-labelledby="response-title">
            <div class="api-lab__panel-head">
              <div>
                <p class="eyebrow">03 / RESPONSE</p>
                <h2 id="response-title">Actual API response</h2>
              </div>
            </div>
            @if (result(); as response) {
              <div class="api-lab__result-meta">
                <span
                  class="api-lab__status"
                  [class.api-lab__status--error]="response.status >= 400"
                  >{{ response.status }} {{ response.statusText }}</span
                ><span>Measured execution: {{ response.elapsedMs }} ms</span
                ><span>{{ response.method }} {{ response.path }}</span>
              </div>
              <h3>Response body</h3>
              <pre class="api-lab__code">{{ pretty(response.body) }}</pre>
              <h3>Response headers</h3>
              <div class="api-lab__scroll">
                <table>
                  <caption>
                    Headers returned by the browser API
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Header</th>
                      <th scope="col">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (header of response.headers; track header.name) {
                      <tr>
                        <th scope="row">{{ header.name }}</th>
                        <td>{{ header.value }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              <p class="api-lab__muted">
                Browsers do not expose Set-Cookie to JavaScript. The session token is intentionally
                absent.
              </p>
            } @else if (failure()) {
              <div class="api-lab__failure" role="alert">
                <strong>Request could not complete</strong>
                <p>{{ failure() }}</p>
                <p>
                  Check that the local API is running, then retry. The endpoint catalog remains
                  available offline.
                </p>
              </div>
            } @else {
              <p class="api-lab__empty">
                Select a preset and execute it to see the real status, timing, body and headers.
              </p>
            }
          </section>
          <section class="api-lab__panel" aria-labelledby="curl-title">
            <div class="api-lab__panel-head">
              <div>
                <p class="eyebrow">04 / REPRODUCE</p>
                <h2 id="curl-title">cURL command</h2>
              </div>
              <button
                appButton
                variant="outline"
                size="small"
                type="button"
                [disabled]="!curlCommand()"
                (click)="copyCurl()"
              >
                {{ copyFeedback() || 'Copy cURL' }}
              </button>
            </div>
            <pre class="api-lab__code">{{
              curlCommand() || 'Fix the request JSON to generate a command.'
            }}</pre>
            <p class="api-lab__muted">
              Accounting commands use a local cookie jar. No session token appears in the command.
            </p>
          </section>
          <section class="api-lab__panel" aria-labelledby="schema-title">
            <div class="api-lab__panel-head">
              <div>
                <p class="eyebrow">05 / SCHEMA</p>
                <h2 id="schema-title">FastAPI OpenAPI reference</h2>
              </div>
              <a href="/api/v1/playground/openapi.json" target="_blank" rel="noopener"
                >Open JSON ↗</a
              >
            </div>
            @if (schema(); as document) {
              <p>
                {{ document.info.title }} · OpenAPI {{ document.openapi }} · version
                {{ document.info.version }}
              </p>
              @if (operation(); as spec) {
                <div class="api-lab__schema-summary">
                  <p><strong>Operation:</strong> {{ spec.summary || endpoint().title }}</p>
                  <p>
                    <strong>Parameters:</strong>
                    @if (spec.parameters?.length) {
                      @for (parameter of spec.parameters; track parameter.name) {
                        <span>{{ parameter.name }} ({{ parameter.in }}) </span>
                      }
                    } @else {
                      None
                    }
                  </p>
                  <p><strong>Responses:</strong> {{ responseCodes(spec) }}</p>
                  <p>
                    <strong>JSON body:</strong> {{ spec.requestBody ? 'Schema available' : 'None' }}
                  </p>
                </div>
                <details>
                  <summary>Inspect OpenAPI operation</summary>
                  <pre class="api-lab__code">{{ pretty(spec) }}</pre>
                </details>
              } @else {
                <p>Schema entry unavailable for this endpoint.</p>
              }
            } @else {
              <p class="api-lab__muted">{{ schemaError() || 'Loading public API schema…' }}</p>
            }
          </section>
        </div>
      </div>
      <section class="api-lab__guide" aria-labelledby="guide-title">
        <p class="eyebrow">WORKFLOW GUIDE</p>
        <h2 id="guide-title">Try an accounting flow</h2>
        <ol>
          <li>Start an accounting session.</li>
          <li>Create a draft invoice for ₹100.00.</li>
          <li>Confirm its document ID (usually 1 in a new session).</li>
          <li>Register a ₹40.00 partial receipt.</li>
          <li>Inspect the journal for equal debits and credits.</li>
        </ol>
        <p>
          This ledger is temporary, isolated and synthetic. Use the accounting simulator for a
          richer visual view.
        </p>
        <a routerLink="/lab/accounting">Open accounting simulator ↗</a>
      </section>
    </main>
  `,
  styleUrl: './api-playground.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiPlaygroundPage implements OnInit {
  readonly endpoints = apiEndpoints;
  readonly groups = ['Basics', 'Validation', 'Accounting'] as const;
  readonly selectedId = signal('health');
  readonly endpoint = computed(() => this.endpoints.find((item) => item.id === this.selectedId())!);
  readonly presetName = signal('Default');
  readonly queryText = signal('{}');
  readonly bodyText = signal('{}');
  readonly headersText = signal(defaultHeaders);
  readonly documentId = signal('1');
  readonly result = signal<ApiResult | null>(null);
  readonly failure = signal('');
  readonly inputError = signal('');
  readonly executing = signal(false);
  readonly copyFeedback = signal('');
  readonly schema = signal<OpenApiDocument | null>(null);
  readonly schemaError = signal('');
  readonly operation = computed(
    () => this.schema()?.paths[this.endpoint().schemaPath]?.[this.endpoint().method.toLowerCase()],
  );
  readonly previewPath = computed(() => {
    try {
      return this.prepare().path;
    } catch {
      return this.endpoint().path;
    }
  });
  readonly curlCommand = computed(() => {
    try {
      return this.toCurl(this.prepare());
    } catch {
      return '';
    }
  });
  ngOnInit(): void {
    void this.loadSchema();
  }
  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  pretty(value: unknown): string {
    return JSON.stringify(value, null, 2);
  }
  responseCodes(operation: OpenApiOperation): string {
    return Object.keys(operation.responses ?? {}).join(', ') || 'None';
  }
  choose(endpoint: ApiEndpoint): void {
    this.selectedId.set(endpoint.id);
    const first = endpoint.presets[0];
    if (first) this.applyPreset(first);
    this.inputError.set('');
  }
  chooseMethod(method: string): void {
    const first = this.endpoints.find((item) => item.method === method);
    if (first) this.choose(first);
  }
  choosePreset(name: string): void {
    const preset = this.endpoint().presets.find((item) => item.name === name);
    if (preset) this.applyPreset(preset);
  }
  private applyPreset(preset: ApiPreset): void {
    this.presetName.set(preset.name);
    this.queryText.set(JSON.stringify(preset.query ?? {}, null, 2));
    this.bodyText.set(JSON.stringify(preset.body ?? {}, null, 2));
  }
  private object(text: string, label: string): Record<string, unknown> {
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      throw new Error(`${label} must be valid JSON.`);
    }
    if (!value || typeof value !== 'object' || Array.isArray(value))
      throw new Error(`${label} must be a JSON object.`);
    return value as Record<string, unknown>;
  }
  private prepare(): PreparedRequest {
    const endpoint = this.endpoint();
    let path = endpoint.path;
    if (endpoint.documentId) {
      const id = Number(this.documentId());
      if (!Number.isInteger(id) || id < 1 || id > 40)
        throw new Error('Document ID must be between 1 and 40.');
      path = path.replace(':id', String(id));
    }
    const query = this.object(this.queryText(), 'Query parameters');
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (!endpoint.queryKeys.includes(key))
        throw new Error(`Query key “${key}” is not allowed for this endpoint.`);
      if ((typeof value !== 'string' && typeof value !== 'number') || String(value).length > 40)
        throw new Error(`Query value for “${key}” is invalid.`);
      params.set(key, String(value));
    }
    if (params.size) path += `?${params.toString()}`;
    const headerInput = this.object(this.headersText(), 'Request headers');
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(headerInput)) {
      if (!['Accept', 'Content-Type', 'X-Demo-Note'].includes(key) || typeof value !== 'string')
        throw new Error(`Header “${key}” is not allowed.`);
      if (key === 'X-Demo-Note' && !/^[A-Za-z0-9 ._-]{0,40}$/.test(value))
        throw new Error('X-Demo-Note must be short plain text.');
      if (key !== 'X-Demo-Note' && value !== 'application/json')
        throw new Error(`${key} must be application/json.`);
      headers[key] = value;
    }
    headers['Accept'] = 'application/json';
    let body: string | undefined;
    if (endpoint.method === 'POST') {
      body = JSON.stringify(this.object(this.bodyText(), 'Request body'));
      if (new TextEncoder().encode(body).length > 4096)
        throw new Error('Request body exceeds the 4 KiB demo limit.');
      headers['Content-Type'] = 'application/json';
    } else {
      delete headers['Content-Type'];
    }
    return { path, method: endpoint.method, headers, body };
  }
  private quote(value: string): string {
    return `'${value.replaceAll("'", "'\\''")}'`;
  }
  private toCurl(request: PreparedRequest): string {
    const url = `${location.origin}${request.path}`;
    const parts = ['curl', '-i', '-X', request.method, this.quote(url)];
    if (this.endpoint().group === 'Accounting')
      parts.push('-b', 'demo-cookies.txt', '-c', 'demo-cookies.txt');
    for (const [key, value] of Object.entries(request.headers))
      parts.push('-H', this.quote(`${key}: ${value}`));
    if (request.body !== undefined) parts.push('--data', this.quote(request.body));
    return parts.join(' \\\n  ');
  }
  async copyCurl(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.curlCommand());
      this.copyFeedback.set('Copied');
    } catch {
      this.copyFeedback.set('Copy unavailable');
    }
  }
  async execute(): Promise<void> {
    if (this.executing()) return;
    let request: PreparedRequest;
    try {
      request = this.prepare();
    } catch (error) {
      this.inputError.set((error as Error).message);
      return;
    }
    this.inputError.set('');
    this.failure.set('');
    this.result.set(null);
    this.executing.set(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const start = performance.now();
    try {
      const response = await fetch(request.path, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });
      const raw = await response.text();
      let body: unknown = raw;
      try {
        body = JSON.parse(raw);
      } catch {
        /* A non-JSON response is displayed as text. */
      }
      const headers = [...response.headers.entries()].map(([name, value]) => ({ name, value }));
      this.result.set({
        status: response.status,
        statusText: response.statusText,
        elapsedMs: Math.round(performance.now() - start),
        body,
        headers,
        method: request.method,
        path: request.path,
      });
    } catch (error) {
      this.failure.set(
        (error as Error).name === 'AbortError'
          ? 'The request timed out after 8 seconds.'
          : 'The backend is unavailable or the network request failed.',
      );
    } finally {
      clearTimeout(timeout);
      this.executing.set(false);
    }
  }
  private async loadSchema(): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('/api/v1/playground/openapi.json', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('schema failed');
      this.schema.set((await response.json()) as OpenApiDocument);
    } catch {
      this.schemaError.set('The schema is unavailable while the backend is offline.');
    } finally {
      clearTimeout(timeout);
    }
  }
}
