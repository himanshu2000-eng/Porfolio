import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { FieldDirective } from '../../shared/ui/field.directive';

interface ToolSpec {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}
interface Trace {
  tool: string;
  arguments: Record<string, unknown>;
  status: string;
  result: Record<string, unknown>;
  duration_ms: number;
}
interface RunResult {
  mode: 'manual_tool' | 'live_tool_calling' | 'refusal';
  trace: Trace[];
  answer: string;
  tool_calls: number;
  duration_ms: number;
  notice?: string;
}

const examples: Record<string, object> = {
  get_professional_profile: {},
  search_projects: { query: 'WebSocket' },
  get_project_details: { project_id: 'communication' },
  get_technical_skills: {},
  search_knowledge_base: { query: 'FastAPI skills' },
  calculate_invoice_totals: { quantity: 2, unit_price: '100.25', tax_percent: 18 },
  simulate_accounting_entries: { kind: 'invoice', amount: '100.25' },
  get_public_github_summary: {},
};

@Component({
  selector: 'app-agent-page',
  imports: [RouterLink, ButtonDirective, FieldDirective],
  template: `
    <main id="main" class="agent container">
      <nav aria-label="Breadcrumb"><a routerLink="/lab">← Engineering Lab</a></nav>
      <header class="agent__hero">
        <p class="eyebrow">ENGINEERING LAB / STRUCTURED TOOL CALLING</p>
        <h1>See every tool.<br /><span>Trace every call.</span></h1>
        <p>
          Explore bounded tools over approved public portfolio content and synthetic accounting
          data. The trace shows observable calls and results only.
        </p>
        <div class="agent__notice" role="note">
          @if (providerMode() === 'live_tool_calling') {
            <strong>Live structured tool calling available.</strong> The configured provider chooses
            tools. The server validates each call and assembles the final summary from results.
          } @else if (providerMode() === 'manual_only') {
            <strong>Manual tool inspection mode.</strong> No AI provider is configured. You can run
            individual tools directly; these calls are never described as AI-selected.
          } @else {
            <strong>Backend unavailable.</strong> The tool catalog and execution cannot load right
            now.
          }
        </div>
      </header>

      <div class="agent__grid">
        <section class="agent__panel" aria-labelledby="controls-heading">
          <p class="eyebrow">01 / EXECUTION</p>
          <h2 id="controls-heading">Choose a path.</h2>
          <fieldset class="agent__mode">
            <legend>Execution mode</legend>
            <label
              ><input
                type="radio"
                name="mode"
                value="manual"
                [checked]="mode() === 'manual'"
                (change)="mode.set('manual')"
              />
              Inspect one tool</label
            >
            <label
              ><input
                type="radio"
                name="mode"
                value="agent"
                [checked]="mode() === 'agent'"
                (change)="mode.set('agent')"
              />
              Ask the live agent</label
            >
          </fieldset>
          @if (mode() === 'agent') {
            <label class="agent__field" for="agent-request">User request</label>
            <textarea
              appField
              id="agent-request"
              rows="5"
              maxlength="500"
              [value]="request()"
              (input)="request.set(value($event))"
            ></textarea>
            <p class="agent__hint">
              The provider must support structured function calls. Maximum four calls and three
              selection rounds.
            </p>
            @if (providerMode() !== 'live_tool_calling') {
              <p class="agent__hint">
                Live agent execution requires a configured structured tool-calling provider.
              </p>
            }
          } @else {
            <label class="agent__field" for="tool-select">Allowed tool</label>
            <select
              class="ui-field"
              id="tool-select"
              [value]="selectedTool()"
              (change)="choose(value($event))"
            >
              @for (tool of tools(); track tool.name) {
                <option [value]="tool.name">{{ tool.name }}</option>
              }
            </select>
            @if (currentTool(); as tool) {
              <p class="agent__hint">{{ tool.description }}</p>
              <details>
                <summary>Validated input schema</summary>
                <pre>{{ pretty(tool.input_schema) }}</pre>
              </details>
            }
            <label class="agent__field" for="tool-arguments">Tool arguments · JSON object</label>
            <textarea
              appField
              id="tool-arguments"
              rows="7"
              spellcheck="false"
              [value]="argumentsText()"
              (input)="argumentsText.set(value($event))"
            ></textarea>
            <p class="agent__hint">
              Direct tool execution is a manual demonstration, not an AI decision.
            </p>
          }
          <button
            appButton
            type="button"
            [disabled]="busy() || providerMode() === 'unavailable'"
            (click)="run()"
          >
            {{ busy() ? 'Executing…' : mode() === 'agent' ? 'Run agent' : 'Execute selected tool' }}
          </button>
          @if (error()) {
            <p class="agent__error" role="alert">{{ error() }}</p>
          }
        </section>

        <section class="agent__panel" aria-labelledby="trace-heading">
          <p class="eyebrow">02 / OBSERVABLE TRACE</p>
          <h2 id="trace-heading">Calls and results.</h2>
          @if (result(); as run) {
            <p class="agent__badge">
              {{
                run.mode === 'manual_tool'
                  ? 'Manual tool execution'
                  : run.mode === 'live_tool_calling'
                    ? 'Provider-selected tool calls'
                    : 'Request declined'
              }}
            </p>
            <p class="agent__hint">
              {{ run.notice || 'Only approved public and synthetic tools are available.' }}
            </p>
            <p class="agent__hint">
              Total duration: {{ run.duration_ms }} ms · Calls: {{ run.tool_calls }}
            </p>
            <ol class="agent__trace">
              @for (step of run.trace; track $index) {
                <li>
                  <div class="agent__trace-head">
                    <strong>{{ step.tool }}</strong><span
                      >{{ step.status }} · {{ step.duration_ms }} ms</span
                    >
                  </div>
                  <details>
                    <summary>Sanitized arguments</summary>
                    <pre>{{ pretty(step.arguments) }}</pre>
                  </details>
                  <details open>
                    <summary>Structured result</summary>
                    <pre>{{ pretty(step.result) }}</pre>
                  </details>
                </li>
              } @empty {
                <li>No tool was executed.</li>
              }
            </ol>
            <div class="agent__answer" aria-live="polite">
              <h3>Final grounded summary</h3>
              <p>{{ run.answer }}</p>
            </div>
          } @else {
            <p class="agent__empty">
              Run a tool to see its validated inputs, status, structured output, duration and
              grounded summary.
            </p>
          }
        </section>
      </div>
      <p class="agent__foot">
        No shell, filesystem, unrestricted SQL, arbitrary network request or external write tool is
        available. Public GitHub results use the verified profile and a bounded repository cache.
      </p>
    </main>
  `,
  styleUrl: './agent.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentPage implements OnInit {
  readonly tools = signal<ToolSpec[]>([]);
  readonly providerMode = signal<'manual_only' | 'live_tool_calling' | 'unavailable'>(
    'unavailable',
  );
  readonly mode = signal<'manual' | 'agent'>('manual');
  readonly selectedTool = signal('get_professional_profile');
  readonly currentTool = computed(() =>
    this.tools().find((tool) => tool.name === this.selectedTool()),
  );
  readonly argumentsText = signal('{}');
  readonly request = signal('Show me the public profile and technical skills.');
  readonly result = signal<RunResult | null>(null);
  readonly error = signal('');
  readonly busy = signal(false);

  ngOnInit(): void {
    void this.loadCatalog();
  }
  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  pretty(value: unknown): string {
    return JSON.stringify(value, null, 2);
  }
  choose(name: string): void {
    if (!this.tools().some((tool) => tool.name === name)) return;
    this.selectedTool.set(name);
    this.argumentsText.set(JSON.stringify(examples[name] ?? {}, null, 2));
    this.error.set('');
  }
  private async loadCatalog(): Promise<void> {
    try {
      const response = await fetch('/api/v1/agent/catalog', { cache: 'no-store' });
      if (!response.ok) throw new Error('catalog unavailable');
      const catalog = (await response.json()) as {
        mode: 'manual_only' | 'live_tool_calling';
        tools: ToolSpec[];
      };
      this.tools.set(catalog.tools);
      this.providerMode.set(catalog.mode);
      this.choose(catalog.tools[0]?.name ?? '');
    } catch {
      this.providerMode.set('unavailable');
      this.error.set('The backend is unavailable. Tool execution cannot start.');
    }
  }
  async run(): Promise<void> {
    if (this.busy()) return;
    let payload: object;
    if (this.mode() === 'manual') {
      let parsed: unknown;
      try {
        parsed = JSON.parse(this.argumentsText());
      } catch {
        this.error.set('Tool arguments must be valid JSON.');
        return;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        this.error.set('Tool arguments must be a JSON object.');
        return;
      }
      payload = { mode: 'manual', tool: this.selectedTool(), arguments: parsed };
    } else {
      if (this.request().trim().length < 3 || this.request().length > 500) {
        this.error.set('Enter a request between 3 and 500 characters.');
        return;
      }
      payload = { mode: 'agent', request: this.request().trim() };
    }
    this.error.set('');
    this.result.set(null);
    this.busy.set(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 17000);
    try {
      const response = await fetch('/api/v1/agent/run', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok) {
        this.error.set(
          response.status === 503
            ? 'The structured tool-calling provider is unavailable. Use manual tool inspection.'
            : response.status === 429
              ? 'Rate limit reached. Wait a minute before trying again.'
              : response.status === 504
                ? 'The request timed out.'
                : `Request failed with HTTP ${response.status}.`,
        );
        return;
      }
      this.result.set((await response.json()) as RunResult);
    } catch (reason) {
      this.error.set(
        (reason as Error).name === 'AbortError'
          ? 'The request timed out.'
          : 'The backend is unavailable or the response could not be read.',
      );
    } finally {
      clearTimeout(timer);
      this.busy.set(false);
    }
  }
}
