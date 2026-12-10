import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { caseStudies } from '../../content/case-studies';
import { ButtonDirective } from '../../shared/ui/button.directive';

@Component({
  selector: 'app-case-study-detail-page',
  imports: [RouterLink, ButtonDirective],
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
            <p class="eyebrow">{{ project.index }} / {{ project.category }}</p>
            <h1>{{ project.title }}</h1>
            <p class="case-detail__lead">{{ project.introduction }}</p>
          </div>
          <div class="case-detail__status" role="note" aria-label="Evidence status">
            <strong>Evidence status</strong>
            <p>
              Project name and topics supplied by owner. Implementation, individual contribution and
              publication details remain under review.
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
            <a href="#screenshots">Screenshots</a>
            <a href="#related-demo">Related demonstration</a>
          </nav>

          <article class="case-detail__article">
            <section id="overview" class="case-section" aria-labelledby="overview-title">
              <p class="eyebrow">01 / PROJECT OVERVIEW</p>
              <h2 id="overview-title">The supplied scope.</h2>
              <p>{{ project.introduction }}</p>
              <p class="case-section__notice">
                The topics below were named in the owner's Phase 4 request. They are a review
                inventory, not a claim that each item was implemented by Himanshu.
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
                    <strong>Verified detail pending</strong>
                    <p>{{ section.pending }}</p>
                  </div>
                </div>
                @if (section.id === 'architecture-overview') {
                  <p class="case-section__caption">
                    An actual system diagram will be added only after a sanitized architecture
                    summary is approved. The topic inventory above is not a topology diagram.
                  </p>
                }
              </section>
            }

            <section id="technology" class="case-section" aria-labelledby="technology-title">
              <p class="eyebrow">10 / TECHNOLOGY STACK</p>
              <h2 id="technology-title">Technology stack</h2>
              <p>
                Only technologies explicitly named in the owner's request appear here. Their precise
                use and versions need confirmation.
              </p>
              <ul class="stack-list">
                @for (item of project.stack; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </section>

            <section id="screenshots" class="case-section" aria-labelledby="screenshots-title">
              <p class="eyebrow">11 / VISUAL EVIDENCE</p>
              <h2 id="screenshots-title">Approved screenshots</h2>
              <div class="screenshot-placeholder" role="note">
                <span class="screenshot-placeholder__mark" aria-hidden="true">□</span>
                <strong>No approved screenshots supplied</strong>
                <p>
                  Project images will appear only after the owner supplies sanitized files and
                  confirms usage rights.
                </p>
              </div>
            </section>

            <section id="related-demo" class="case-section" aria-labelledby="related-demo-title">
              <p class="eyebrow">12 / PORTFOLIO DEMO</p>
              <h2 id="related-demo-title">Related interactive demonstration</h2>
              <div class="demo-panel">
                <div>
                  <strong>{{ project.relatedDemo }}</strong>
                  <p>
                    This is a separate portfolio demonstration. It will use synthetic data and is
                    not an interface to the professional project.
                  </p>
                </div>
                <a appButton variant="outline" routerLink="/lab"
                  >View lab plan <span aria-hidden="true">↗</span></a
                >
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
  readonly study = computed(() => caseStudies.find((item) => item.slug === this.slug()));
}
