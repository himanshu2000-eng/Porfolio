import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-project-card',
  imports: [RouterLink],
  template: `
    <article class="project-card">
      <div class="project-card__art" aria-hidden="true">
        <span class="project-card__node project-card__node--one"></span>
        <span class="project-card__node project-card__node--two"></span>
        <span class="project-card__node project-card__node--three"></span>
        <span class="project-card__line"></span>
        <span class="project-card__index">{{ index() }}</span>
      </div>
      <div class="project-card__body">
        <span class="eyebrow">Professional project · details under review</span>
        <span class="project-card__meta">{{ ecosystem() }} / {{ category() }}</span>
        <h3>{{ title() }}</h3>
        <p>{{ description() }}</p>
        <p class="project-card__meta">{{ stack().join(' · ') }}</p>
        <ul class="project-card__capabilities">
          @for (capability of capabilities(); track capability) {
            <li>{{ capability }}</li>
          }
        </ul>
        <a
          class="project-card__link"
          [routerLink]="[
            slug() === 'nordic-bank-api' || slug() === 'fuel-station-mobile-app'
              ? '/projects'
              : '/work',
            slug(),
          ]"
        >
          Read case study <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCardComponent {
  readonly index = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly slug = input.required<string>();
  readonly ecosystem = input<string>('');
  readonly category = input<string>('');
  readonly stack = input<readonly string[]>([]);
  readonly capabilities = input<readonly string[]>([]);
}
