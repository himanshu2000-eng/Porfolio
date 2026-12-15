import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { visibleCaseStudies } from '../../content/case-studies';
import { architectureDiagrams } from '../../content/architecture-diagrams';
import { approvedScreenshots } from '../../content/approved-screenshots';
import { ArchitectureDiagramComponent } from './architecture-diagram.component';
import { ScreenshotGalleryComponent } from './screenshot-gallery.component';
import { ButtonDirective } from '../../shared/ui/button.directive';

@Component({
  selector: 'app-case-study-detail-page',
  imports: [RouterLink, ButtonDirective, ArchitectureDiagramComponent, ScreenshotGalleryComponent],
  template: `
    <main id="main" class="case-detail container">
      @if (study(); as project) {
        <nav class="case-detail__breadcrumbs" aria-label="Breadcrumb">
          <a routerLink="/">Home</a><span aria-hidden="true">/</span>
          <a routerLink="/work">Case studies</a><span aria-hidden="true">/</span>
          <span aria-current="page">{{ project.title }}</span>
        </nav>

        <header class="case-detail__hero">
          <div>
            <p class="eyebrow">
              {{ project.index }} / {{ project.ecosystem }} / {{ project.category }}
            </p>
            <h1>{{ project.title }}</h1>
            <p class="case-detail__lead">{{ project.introduction }}</p>
          </div>
          <div class="case-detail__status" role="note" aria-label="Evidence status">
            <strong>Evidence status</strong>
            <p>
              {{ project.evidenceClassification }}. Individual contribution and publication details
              remain under review.
            </p>
          </div>
        </header>

        <div class="case-detail__layout">
          <nav class="case-detail__toc" aria-label="On this page">
            <p class="eyebrow">IN THIS CASE STUDY</p>
            <a href="#overview">Project overview</a>
            @for (section of project.reviewSections; track section.id) {
              <a [href]="'#' + section.id">{{ section.title }}</a>
            }
            <a href="#technology">Technology stack</a>
            @if (project.slug === 'nordic-bank-api' || project.slug === 'fuel-station-mobile-app') {
              <a href="#architecture-diagrams">Architecture diagrams</a>
            }
            <a href="#screenshots">Screenshots</a>
            <a href="#related-projects">Related projects</a>
            <a href="#related-demo">Related demonstration</a>
          </nav>

          <article class="case-detail__article">
            <section id="overview" class="case-section" aria-labelledby="overview-title">
              <p class="eyebrow">01 / PROJECT OVERVIEW</p>
              <h2 id="overview-title">Project scope.</h2>
              <p>{{ project.introduction }}</p>
              <p class="case-section__notice">
                These topics are an owner-supplied or repository-observed review inventory. They do
                not establish individual contribution, deployed behavior or publication approval.
              </p>
              <ul class="topic-grid">
                @for (topic of project.suppliedTopics; track topic) {
                  <li>{{ topic }}</li>
                }
              </ul>
            </section>

            @for (section of project.reviewSections; track section.id; let number = $index) {
              <section
                [id]="section.id"
                class="case-section"
                [attr.aria-labelledby]="section.id + '-title'"
              >
                <p class="eyebrow">
                  {{ number + 2 < 10 ? '0' : '' }}{{ number + 2 }} / OWNER REVIEW
                </p>
                <h2 [id]="section.id + '-title'">{{ section.title }}</h2>
                <div class="case-section__pending">
                  <span class="case-section__pending-icon" aria-hidden="true">↗</span>
                  <div>
                    <strong>{{
                      section.evidence === 'repository-observed'
                        ? 'Repository observation · owner review pending'
                        : 'Verified detail pending'
                    }}</strong>
                    <p>{{ section.pending }}</p>
                  </div>
                </div>
                @if (section.id === 'architecture-overview') {
                  <p class="case-section__caption">
                    Actual implementation topology remains pending owner-approved, sanitized
                    evidence. The interactive views below are conceptual interpretations of the
                    supplied topics.
                  </p>
                  @for (diagram of diagrams(project.slug); track diagram.id) {
                    <app-architecture-diagram [diagram]="diagram" />
                  }
                }
              </section>
            }

            <section id="technology" class="case-section" aria-labelledby="technology-title">
              <p class="eyebrow">10 / TECHNOLOGY STACK</p>
              <h2 id="technology-title">Technology stack</h2>
              <p>
                Technologies are labeled by evidence source. Their exact use in a deployed system
                and personal contribution remain under review.
              </p>
              <ul class="stack-list">
                @for (item of project.stack; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </section>

            @if (project.slug === 'nordic-bank-api' || project.slug === 'fuel-station-mobile-app') {
              <section
                id="architecture-diagrams"
                class="case-section"
                aria-labelledby="architecture-diagrams-title"
              >
                <p class="eyebrow">ARCHITECTURE REVIEW</p>
                <h2 id="architecture-diagrams-title">Interactive architecture concepts</h2>
                <p>
                  Components come from a bounded source review. Connections and ordering are
                  conceptual until a sanitized architecture is approved.
                </p>
                @for (diagram of diagrams(project.slug); track diagram.id) {
                  <app-architecture-diagram [diagram]="diagram" />
                }
              </section>
            }

            <section id="screenshots" class="case-section" aria-labelledby="screenshots-title">
              <p class="eyebrow">11 / VISUAL EVIDENCE</p>
              <h2 id="screenshots-title">Approved screenshots</h2>
              <app-screenshot-gallery [images]="screenshots(project.slug)" />
            </section>

            <section
              id="related-projects"
              class="case-section"
              aria-labelledby="related-projects-title"
            >
              <p class="eyebrow">ECOSYSTEM</p>
              <h2 id="related-projects-title">Related projects</h2>
              @if (relatedSlugs(project.relatedProjects).length) {
                @for (slug of relatedSlugs(project.relatedProjects); track slug) {
                  <p>
                    <a class="text-link" [routerLink]="[projectPath(slug), slug]"
                      >{{ relatedTitle(slug) }} ↗</a
                    >
                  </p>
                }
              } @else {
                <p>No other project is grouped in this ecosystem.</p>
              }
            </section>

            <section id="related-demo" class="case-section" aria-labelledby="related-demo-title">
              <p class="eyebrow">12 / PORTFOLIO DEMO</p>
              <h2 id="related-demo-title">Related interactive demonstration</h2>
              <div class="demo-panel">
                <div>
                  <strong>{{ project.relatedDemo }}</strong>
                  <p>
                    This is a separate portfolio demonstration using synthetic data. It is not an
                    interface to the professional project.
                  </p>
                </div>
                @if (
                  project.slug === 'fuel-station-erp' || project.slug === 'fuel-station-mobile-app'
                ) {
                  <a appButton variant="outline" routerLink="/lab/accounting"
                    >Open accounting demo <span aria-hidden="true">↗</span></a
                  >
                } @else if (project.slug === 'nordic-bank-api') {
                  <a appButton variant="outline" routerLink="/lab/api"
                    >Open API demo <span aria-hidden="true">↗</span></a
                  >
                } @else {
                  <a appButton variant="outline" routerLink="/lab/realtime"
                    >Open real-time demo <span aria-hidden="true">↗</span></a
                  >
                }
              </div>
            </section>
          </article>
        </div>
        <div class="case-detail__next">
          <a routerLink="/work">← All case studies</a>
        </div>
      } @else {
        <div class="case-detail__missing">
          <p class="eyebrow">CASE STUDY NOT FOUND</p>
          <h1>This project page is unavailable.</h1>
          <p>Choose a project from the case study index.</p>
          <a appButton routerLink="/work">Browse case studies</a>
        </div>
      }
    </main>
  `,
  styleUrl: './case-study-detail.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug'))), {
    initialValue: this.route.snapshot.paramMap.get('slug'),
  });
  readonly study = computed(() => visibleCaseStudies.find((item) => item.slug === this.slug()));
  readonly diagrams = (slug: string) => architectureDiagrams[slug] ?? [];
  readonly screenshots = (slug: string) => approvedScreenshots[slug] ?? [];
  readonly relatedTitle = (slug: string) =>
    visibleCaseStudies.find((item) => item.slug === slug)?.title ?? 'Project';
  readonly relatedSlugs = (slugs: readonly string[]) =>
    slugs.filter((slug) => visibleCaseStudies.some((item) => item.slug === slug));
  readonly projectPath = (slug: string) =>
    slug === 'nordic-bank-api' || slug === 'fuel-station-mobile-app' ? '/projects' : '/work';
}
