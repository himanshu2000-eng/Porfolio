import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { CodeBlockComponent } from '../../shared/ui/code-block.component';
import { DialogComponent } from '../../shared/ui/dialog.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state.component';
import { ErrorStateComponent } from '../../shared/ui/error-state.component';
import { FieldDirective } from '../../shared/ui/field.directive';
import { LoadingSkeletonComponent } from '../../shared/ui/loading-skeleton.component';
import { TerminalComponent } from '../../shared/ui/terminal.component';
import { TooltipComponent } from '../../shared/ui/tooltip.component';

interface LabModule {
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly symbol: string;
  readonly route?: string;
}

@Component({
  selector: 'app-lab-page',
  imports: [
    RouterLink,
    ButtonDirective,
    CodeBlockComponent,
    DialogComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    FieldDirective,
    LoadingSkeletonComponent,
    TerminalComponent,
    TooltipComponent,
  ],
  template: `
    <main id="main" class="lab-page container">
      <div class="lab-hero">
        <div class="lab-hero__copy">
          <p class="eyebrow">ENGINEERING LAB / SYNTHETIC DEMONSTRATIONS</p>
          <h1>Systems you can<br /><span>explore.</span></h1>
          <p>
            Explore working accounting, real-time, API, retrieval and agent demonstrations.
            Demonstrations use synthetic or approved public content and are separate from
            professional systems.
          </p>
          <div class="lab-hero__actions">
            <button appButton type="button" (click)="aboutDialog.open()">
              How this lab works <span aria-hidden="true">↗</span>
            </button>
            <a appButton variant="outline" routerLink="/">Back to overview</a>
          </div>
        </div>
        <div class="lab-hero__visual" aria-hidden="true">
          <div class="lab-hero__visual-label">LABORATORY / 00</div>
          <div class="lab-orbit"><span class="lab-orbit__core">HG</span><i></i><i></i><i></i></div>
          <div class="lab-hero__visual-foot">PLAN → BUILD → VERIFY</div>
        </div>
      </div>

      <section class="lab-section" aria-labelledby="modules-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">01 / MODULES</p>
            <h2 id="modules-title">Explore the lab.</h2>
          </div>
          <div class="lab-section__note">
            <span>Portfolio demos · synthetic data</span
            ><app-tooltip
              text="All demonstrations use invented data and do not connect to employer or client systems."
              label="What does synthetic data mean?"
            />
          </div>
        </div>

        <label class="lab-search" for="lab-search-input"
          ><span>Find a module</span
          ><input
            appField
            id="lab-search-input"
            type="search"
            placeholder="Search modules"
            [value]="query()"
            (input)="onSearch($event)"
        /></label>
        <p class="lab-count" aria-live="polite">{{ filteredModules().length }} modules</p>
        @if (filteredModules().length) {
          <div class="lab-grid">
            @for (module of filteredModules(); track module.number) {
              <article class="lab-module">
                <div class="lab-module__head">
                  <span>{{ module.number }} / 06</span
                  ><span class="lab-module__symbol" aria-hidden="true">{{ module.symbol }}</span>
                </div>
                <div>
                  <h3>{{ module.title }}</h3>
                  <p>{{ module.description }}</p>
                </div>
                @if (module.route) {
                  <a appButton [routerLink]="module.route"
                    >Open
                    {{
                      module.number === '01'
                        ? 'accounting'
                        : module.number === '02'
                          ? 'real-time'
                          : module.number === '03'
                            ? 'API'
                            : module.number === '06'
                              ? 'agent'
                              : 'assistant'
                    }}
                    demo</a
                  >
                } @else {
                  <span class="lab-module__status">Planned for a later phase</span>
                }
              </article>
            }
          </div>
        } @else {
          <app-empty-state
            title="No modules match"
            message="Try a different search term to explore the lab."
          />
        }
      </section>

      <section class="lab-section lab-section--foundation" aria-labelledby="foundation-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">02 / FOUNDATION SIGNAL</p>
            <h2 id="foundation-title">A small API, clearly exposed.</h2>
          </div>
          <p>
            The health endpoint is implemented in Phase 1. The request and response below are an
            example; the API playground above can execute it live.
          </p>
        </div>
        <div class="foundation-grid">
          <app-code-block language="HTTP / example" code="GET /api/v1/health" />
          <app-terminal [lines]="terminalLines" />
        </div>
      </section>

      <section class="lab-section lab-section--states" aria-labelledby="states-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">03 / INTERFACE STATES</p>
            <h2 id="states-title">Designed for every state.</h2>
          </div>
          <p>Loading, empty and error patterns are prepared for future modules.</p>
        </div>
        <details class="states-preview">
          <summary>Preview interface states <span aria-hidden="true">↗</span></summary>
          <div class="states-preview__grid">
            <div>
              <p class="eyebrow">LOADING / SAMPLE</p>
              <app-loading-skeleton />
            </div>
            <div>
              <p class="eyebrow">EMPTY / SAMPLE</p>
              <app-empty-state
                title="Nothing to show yet"
                message="Content will appear here when an experiment has data."
              />
            </div>
            <div>
              <p class="eyebrow">ERROR / SAMPLE</p>
              <app-error-state
                title="A request could not finish"
                message="A future demo will explain the issue and offer a safe retry."
              />
            </div>
          </div>
        </details>
      </section>
    </main>

    <app-dialog #aboutDialog title="A lab for clear demonstrations">
      <p>
        The accounting, real-time, API, retrieval and agent demonstrations use synthetic or approved
        data and bounded endpoints.
      </p>
      <p>
        Each demo will explain what is simulated and what was verified before it is presented as
        working.
      </p>
    </app-dialog>
  `,
  styleUrl: './lab.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabPage {
  readonly query = signal('');
  readonly terminalLines = ['> GET /api/v1/health', '< 200 OK', '{ "status": "ok" }'] as const;
  readonly modules: readonly LabModule[] = [
    {
      number: '01',
      title: 'Accounting engine',
      description: 'Create and reconcile synthetic INR invoices and bills.',
      route: '/lab/accounting',
      symbol: '∑',
    },
    {
      number: '02',
      title: 'Real-time channel',
      description: 'Send sample messages across two live WebSocket clients.',
      route: '/lab/realtime',
      symbol: '↝',
    },
    {
      number: '03',
      title: 'API playground',
      description: 'Execute real requests against allowlisted demo endpoints.',
      route: '/lab/api',
      symbol: '{ }',
    },
    {
      number: '04',
      title: 'RAG explorer',
      description: 'Ask about the portfolio and inspect approved source matches.',
      route: '/lab/assistant',
      symbol: '⌁',
    },
    {
      number: '05',
      title: 'Portfolio assistant',
      description: 'Explore answers grounded in approved portfolio content.',
      route: '/lab/assistant',
      symbol: '✳',
    },
    {
      number: '06',
      title: 'Agent tools',
      description: 'See bounded, allowlisted tool calls over synthetic tasks.',
      route: '/lab/agent',
      symbol: '◇',
    },
  ];
  readonly filteredModules = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.modules.filter((module) =>
      `${module.title} ${module.description}`.toLowerCase().includes(query),
    );
  });

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
