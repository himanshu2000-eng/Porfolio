import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ArchitectureDiagram, ArchitectureNode } from '../../content/architecture-diagrams';
import { ButtonDirective } from '../../shared/ui/button.directive';

@Component({
  selector: 'app-architecture-diagram',
  imports: [ButtonDirective],
  template: `
    <section class="diagram" [attr.aria-labelledby]="diagram().id + '-title'">
      <div class="diagram__heading">
        <div>
          <h3 [id]="diagram().id + '-title'">{{ diagram().title }}</h3>
          <p class="eyebrow">{{ diagram().classification ?? 'Conceptual' }}</p>
          <p>{{ diagram().scope }}</p>
        </div>
        <div class="diagram__controls" aria-label="Diagram zoom controls">
          <button
            appButton
            variant="outline"
            size="small"
            type="button"
            (click)="zoomOut()"
            [disabled]="zoom() <= 0.75"
            [attr.aria-label]="'Zoom out ' + diagram().title"
          >
            −
          </button>
          <output [attr.aria-label]="'Zoom level for ' + diagram().title"
            >{{ zoomPercent() }}%</output
          >
          <button
            appButton
            variant="outline"
            size="small"
            type="button"
            (click)="zoomIn()"
            [disabled]="zoom() >= 1.5"
            [attr.aria-label]="'Zoom in ' + diagram().title"
          >
            +
          </button>
          <button appButton variant="text" size="small" type="button" (click)="reset()">
            Reset
          </button>
        </div>
      </div>
      <p class="diagram__hint">
        Scroll horizontally on a small screen. Select a component for its responsibilities.
      </p>
      <div
        class="diagram__viewport"
        tabindex="0"
        [attr.aria-label]="diagram().title + ' visual diagram; scroll to inspect'"
      >
        <div
          class="diagram__extent"
          [style.width.px]="860 * zoom()"
          [style.height.px]="480 * zoom()"
        >
          <div class="diagram__canvas" [style.transform]="'scale(' + zoom() + ')'">
            <svg
              viewBox="0 0 860 480"
              width="860"
              height="480"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <marker
                  [attr.id]="diagram().id + '-arrow'"
                  markerWidth="8"
                  markerHeight="8"
                  refX="7"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 Z" fill="#8999a6" />
                </marker>
              </defs>
              @for (edge of diagram().flows; track $index) {
                <line
                  [attr.x1]="position(edge.from)?.x! + 90"
                  [attr.y1]="position(edge.from)?.y! + 35"
                  [attr.x2]="position(edge.to)?.x! + 90"
                  [attr.y2]="position(edge.to)?.y! + 35"
                  [attr.marker-end]="'url(#' + diagram().id + '-arrow)'"
                />
              }
            </svg>
            @for (item of diagram().nodes; track item.id) {
              <button
                type="button"
                class="diagram__node"
                [class.diagram__node--selected]="selectedId() === item.id"
                [attr.data-kind]="item.kind"
                [style.left.px]="item.x"
                [style.top.px]="item.y"
                [attr.aria-pressed]="selectedId() === item.id"
                (click)="select(item.id)"
              >
                <span class="diagram__node-kind">{{ item.kind }}</span><strong>{{
                  item.label
                }}</strong>
              </button>
            }
          </div>
        </div>
      </div>
      <div class="diagram__legend" aria-label="Diagram legend">
        <strong>Legend</strong>
        <span><i data-kind="client"></i> Client</span
        ><span><i data-kind="service"></i> Service or capability</span>
        <span><i data-kind="data"></i> Data</span
        ><span><i data-kind="boundary"></i> Access or lifecycle boundary</span>
        <span>→ Proposed data or control flow</span>
      </div>
      @if (selectedNode(); as selected) {
        <div
          class="diagram__inspector"
          role="region"
          [attr.aria-label]="selected.label + ' details'"
        >
          <h4>{{ selected.label }}</h4>
          <dl>
            <div>
              <dt>Responsibility</dt>
              <dd>{{ selected.responsibility }}</dd>
            </div>
            <div>
              <dt>Technology</dt>
              <dd>{{ selected.technology }}</dd>
            </div>
            <div>
              <dt>Engineering consideration</dt>
              <dd>{{ selected.consideration }}</dd>
            </div>
          </dl>
        </div>
      }
      <details class="diagram__alternative">
        <summary>Accessible text description and flows</summary>
        <p>{{ diagram().scope }} Select a component above or read its description below.</p>
        <ul>
          @for (item of diagram().nodes; track item.id) {
            <li>
              <strong>{{ item.label }}:</strong> {{ item.responsibility }} Technology:
              {{ item.technology }} Consideration: {{ item.consideration }}
            </li>
          }
        </ul>
        <h4>Proposed flows</h4>
        <ol>
          @for (edge of diagram().flows; track $index) {
            <li>{{ label(edge.from) }} → {{ label(edge.to) }}: {{ edge.label }}</li>
          }
        </ol>
      </details>
    </section>
  `,
  styleUrl: './architecture-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchitectureDiagramComponent {
  readonly diagram = input.required<ArchitectureDiagram>();
  readonly zoom = signal(1);
  readonly selectedId = signal<string | null>(null);
  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));
  readonly selectedNode = computed(() =>
    this.diagram().nodes.find((item) => item.id === this.selectedId()),
  );
  position(id: string): ArchitectureNode | undefined {
    return this.diagram().nodes.find((item) => item.id === id);
  }
  label(id: string): string {
    return this.position(id)?.label ?? id;
  }
  select(id: string): void {
    this.selectedId.set(id);
  }
  zoomIn(): void {
    this.zoom.update((value) => Math.min(1.5, Math.round((value + 0.25) * 100) / 100));
  }
  zoomOut(): void {
    this.zoom.update((value) => Math.max(0.75, Math.round((value - 0.25) * 100) / 100));
  }
  reset(): void {
    this.zoom.set(1);
    this.selectedId.set(null);
  }
}
