import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkillBadgeComponent } from '../../shared/ui/skill-badge.component';
import { portfolioContent } from '../../content/portfolio-content';
import { visibleCaseStudies } from '../../content/case-studies';

@Component({
  selector: 'app-skill-explorer',
  imports: [SkillBadgeComponent, RouterLink],
  template: `
    <div class="skill-explorer">
      <div class="skill-explorer__filters" role="group" aria-label="Explore technical skills">
        @for (group of groups; track group.id) {
          <button
            type="button"
            class="skill-explorer__filter"
            [class.is-selected]="selectedGroupId() === group.id"
            [attr.aria-pressed]="selectedGroupId() === group.id"
            (click)="selectedGroupId.set(group.id)"
          >
            {{ group.title }}
          </button>
        }
      </div>
      <div class="skill-explorer__detail" aria-live="polite">
        <p class="skill-explorer__context">
          @switch (selectedGroup().context) {
            @case ('professional') {
              Professional expertise
            }
            @case ('portfolio-demo') {
              Portfolio demo · planned
            }
            @case ('review') {
              Scope needs owner review
            }
          }
        </p>
        <h3>{{ selectedGroup().title }}</h3>
        <p>{{ selectedGroup().description }}</p>
        <div class="skill-explorer__list">
          @for (skill of selectedGroup().skills; track $index) {
            <app-skill-badge [label]="skill" />
          }
        </div>
        @for (project of relatedProjects(); track project.slug) {
          <a
            [routerLink]="[
              project.slug === 'nordic-bank-api' || project.slug === 'fuel-station-mobile-app'
                ? '/projects'
                : '/work',
              project.slug,
            ]"
            >{{ project.title }} case study ↗</a
          >
        }
      </div>
    </div>
  `,
  styleUrl: './skill-explorer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillExplorerComponent {
  readonly groups = portfolioContent.skills;
  readonly selectedGroupId = signal(this.groups[0]!.id);
  readonly selectedGroup = computed(
    () => this.groups.find((group) => group.id === this.selectedGroupId()) ?? this.groups[0]!,
  );
  readonly relatedProjects = computed(() =>
    visibleCaseStudies.filter((project) =>
      this.selectedGroup().relatedProjectSlugs?.includes(project.slug),
    ),
  );
}
