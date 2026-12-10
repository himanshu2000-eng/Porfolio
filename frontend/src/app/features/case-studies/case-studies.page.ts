import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaseStudyCategory, caseStudies, caseStudyCategories } from '../../content/case-studies';
import { ProjectCardComponent } from '../../shared/ui/project-card.component';

type Filter = 'All projects' | CaseStudyCategory;

@Component({
  selector: 'app-case-studies-page',
  imports: [RouterLink, ProjectCardComponent],
  template: `
    <main id="main" class="container work-page">
      <div class="work-page__intro">
        <a class="text-link" routerLink="/">← Back to overview</a>
        <p class="eyebrow">PROFESSIONAL PROJECTS / OWNER-SUPPLIED SCOPE</p>
        <h1>Engineering case studies.</h1>
        <p>
          Three project scopes were supplied for this portfolio. The pages distinguish those topics
          from implementation details, personal contributions and assets that still need owner
          review.
        </p>
      </div>

      <section aria-labelledby="project-list-title">
        <div class="work-page__section-heading">
          <h2 id="project-list-title">Explore by domain.</h2>
          <p>Filter the project inventory. All results are local to this page.</p>
        </div>
        <div class="work-page__filters" role="group" aria-label="Filter projects">
          @for (filter of filters; track filter) {
            <button
              type="button"
              [class.is-selected]="selectedFilter() === filter"
              [attr.aria-pressed]="selectedFilter() === filter"
              (click)="selectedFilter.set(filter)"
            >
              {{ filter }}
            </button>
          }
        </div>
        <p class="work-page__result" role="status">
          {{ filteredStudies().length }}
          {{ filteredStudies().length === 1 ? 'project' : 'projects' }}
        </p>
        <div class="work-page__grid">
          @for (study of filteredStudies(); track study.slug) {
            <app-project-card
              [index]="study.index"
              [title]="study.title"
              [description]="study.introduction"
              [slug]="study.slug"
            />
          }
        </div>
      </section>
    </main>
  `,
  styleUrl: './case-studies.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudiesPage {
  readonly filters: readonly Filter[] = ['All projects', ...caseStudyCategories];
  readonly selectedFilter = signal<Filter>('All projects');
  readonly filteredStudies = computed(() =>
    this.selectedFilter() === 'All projects'
      ? caseStudies
      : caseStudies.filter((study) => study.category === this.selectedFilter()),
  );
}
