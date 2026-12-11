import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkillExplorerComponent } from './skill-explorer.component';
import { BentoCardComponent } from '../../shared/ui/bento-card.component';
import { BentoGridComponent } from '../../shared/ui/bento-grid.component';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { ProjectCardComponent } from '../../shared/ui/project-card.component';
import { portfolioContent } from '../../content/portfolio-content';
import { caseStudies } from '../../content/case-studies';
import { professionalLinks } from '../../content/professional-links';

@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    SkillExplorerComponent,
    BentoCardComponent,
    BentoGridComponent,
    ButtonDirective,
    ProjectCardComponent,
  ],
  template: `
    <main id="main">
      <section class="hero container" aria-labelledby="hero-title">
        <div class="hero__copy">
          <div class="hero__eyebrow">
            <span class="status-dot" aria-hidden="true"></span> {{ content.location }}
          </div>
          <p class="hero__overline">{{ content.name }}</p>
          <h1 id="hero-title">Python Backend <span>&amp; Product Engineer.</span></h1>
          <p class="hero__description">{{ content.statement }}</p>
          <div class="hero__actions">
            <a appButton href="#work">Explore My Work <span aria-hidden="true">↗</span></a>
            <a appButton variant="outline" routerLink="/lab">Engineering Lab</a>
            @if (content.resumeUrl; as resumeUrl) {
              <a
                appButton
                variant="outline"
                [href]="resumeUrl"
                target="_blank"
                rel="noopener noreferrer"
                >View Resume</a
              >
              <a appButton variant="outline" [href]="resumeUrl" download>Download Resume</a>
            } @else {
              <button appButton variant="outline" type="button" (click)="resumeNotice.set(true)">
                Download Resume
              </button>
            }
            <a appButton variant="outline" href="#contact">Contact Me</a>
          </div>
          @if (resumeNotice()) {
            <p class="hero__notice" role="status">
              Resume download is unavailable while the approved file is being prepared.
            </p>
          }
          <p class="hero__micro">
            {{ content.experienceYears }} years of experience · {{ content.currentRole }} at
            {{ content.currentCompany }}
          </p>
          <p class="hero__micro">
            <a [href]="links.github" target="_blank" rel="noopener noreferrer">GitHub ↗</a> ·
            <a [href]="links.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </p>
        </div>

        <div class="hero__visual" aria-label="Illustrative map of engineering focus">
          <div class="hero__visual-top"><span>ENGINEERING CANVAS</span><span>01 / 03</span></div>
          <div class="system-map">
            <span class="system-map__rail" aria-hidden="true"></span>
            <div class="system-map__row">
              <span class="system-map__glyph system-map__glyph--interface" aria-hidden="true"
                >⌘</span
              >
              <div><small>PRODUCT SURFACE</small><strong>Angular &amp; Flutter</strong></div>
              <span class="system-map__number">01</span>
            </div>
            <div class="system-map__row">
              <span class="system-map__glyph system-map__glyph--backend" aria-hidden="true">⌁</span>
              <div><small>APPLICATION LAYER</small><strong>Python &amp; FastAPI</strong></div>
              <span class="system-map__number">02</span>
            </div>
            <div class="system-map__row">
              <span class="system-map__glyph system-map__glyph--delivery" aria-hidden="true"
                >◈</span
              >
              <div><small>DELIVERY &amp; SIGNAL</small><strong>CI/CD &amp; monitoring</strong></div>
              <span class="system-map__number">03</span>
            </div>
          </div>
          <div class="hero__visual-bottom">
            <span class="pulse-line" aria-hidden="true"></span> FROM CONCEPT TO OPERATION
          </div>
        </div>
      </section>

      <div class="container hero-stats" aria-label="Professional profile summary">
        <div>
          <strong>{{ content.experienceYears }}</strong><span>Years of experience</span>
        </div>
        <div>
          <strong>{{ content.currentRole }}</strong><span>Current designation</span>
        </div>
        <div>
          <strong>{{ content.location }}</strong><span>Current location</span>
        </div>
      </div>

      <section id="profile" class="section container" aria-labelledby="profile-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">01 / PROFILE</p>
            <h2 id="profile-title">Engineering across the product.</h2>
          </div>
          <p>A concise view of my confirmed professional background.</p>
        </div>
        <div class="profile-grid">
          <div class="profile-summary">
            @for (paragraph of content.summary; track paragraph) {
              <p>{{ paragraph }}</p>
            }
          </div>
          <div class="experience-panel">
            <p class="eyebrow">EXPERIENCE TIMELINE</p>
            <ol class="experience-timeline">
              <li>
                <span class="experience-timeline__marker" aria-hidden="true"></span>
                <div>
                  <span class="experience-timeline__period"
                    >Current · dates pending owner review</span
                  >
                  <h3>{{ content.currentRole }}</h3>
                  <p>{{ content.currentCompany }} · {{ content.location }}</p>
                  <p>Python backend and product engineering focus.</p>
                </div>
              </li>
            </ol>
            <p class="experience-panel__note">
              Earlier roles and employment dates need owner review before publication.
            </p>
          </div>
        </div>
      </section>

      <section id="capabilities" class="section container" aria-labelledby="capabilities-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">02 / CAPABILITIES</p>
            <h2 id="capabilities-title">The layers behind a product.</h2>
          </div>
          <p>Backend systems, product interfaces and the delivery work that connects them.</p>
        </div>

        <app-bento-grid>
          <app-bento-card [span]="7" class="capability-card capability-card--backend">
            <div class="capability-card__top">
              <span class="card-index">01 / BACKEND</span
              ><span class="card-symbol" aria-hidden="true">&#123; &#125;</span>
            </div>
            <div class="capability-card__body">
              <h3>Built around the backend.</h3>
              <p>{{ content.capabilities.backend }}</p>
              <div class="capability-card__tags">
                <span>Python</span><span>FastAPI</span><span>REST APIs</span>
              </div>
            </div>
          </app-bento-card>
          <app-bento-card [span]="5" class="capability-card capability-card--realtime">
            <div class="capability-card__top">
              <span class="card-index">02 / REAL TIME</span
              ><span class="card-symbol" aria-hidden="true">↝</span>
            </div>
            <div class="capability-card__body">
              <div class="signal-graphic" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
              <h3>Systems in motion.</h3>
              <p>{{ content.capabilities.realtime }}</p>
            </div>
          </app-bento-card>
          <app-bento-card class="capability-card capability-card--product">
            <div class="capability-card__top">
              <span class="card-index">03 / PRODUCT</span
              ><span class="card-symbol" aria-hidden="true">▦</span>
            </div>
            <div class="capability-card__body">
              <h3>Useful interfaces.</h3>
              <p>{{ content.capabilities.frontend }}</p>
            </div>
          </app-bento-card>
          <app-bento-card class="capability-card capability-card--delivery">
            <div class="capability-card__top">
              <span class="card-index">04 / DELIVERY</span
              ><span class="card-symbol" aria-hidden="true">↗</span>
            </div>
            <div class="capability-card__body">
              <h3>Beyond the merge.</h3>
              <p>{{ content.capabilities.delivery }}</p>
            </div>
          </app-bento-card>
          <app-bento-card class="capability-card capability-card--profile">
            <div class="capability-card__top">
              <span class="card-index">05 / TODAY</span
              ><span class="card-symbol" aria-hidden="true">◎</span>
            </div>
            <div class="capability-card__body">
              <h3>Current role.</h3>
              <p>{{ content.capabilities.currentRole }}</p>
            </div>
          </app-bento-card>
        </app-bento-grid>
      </section>

      <section id="skills" class="section section--skills container" aria-labelledby="skills-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">03 / TOOLKIT</p>
            <h2 id="skills-title">Tools selected for the work.</h2>
          </div>
          <p>Explore the technologies and practices in my professional profile.</p>
        </div>
        <app-skill-explorer />
      </section>

      <section id="work" class="section container" aria-labelledby="work-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">04 / SELECTED WORK</p>
            <h2 id="work-title">The story behind the systems.</h2>
          </div>
          <p>
            These project topics were supplied by the owner. Technical decisions, personal
            contribution and visuals remain under source and publication review.
          </p>
        </div>
        <div class="project-grid">
          @for (project of studies; track project.slug) {
            <app-project-card
              [index]="project.index"
              [title]="project.title"
              [description]="project.introduction"
              [slug]="project.slug"
            />
          }
        </div>
        <a class="work-index-link" routerLink="/work"
          >Browse all case studies <span aria-hidden="true">↗</span></a
        >
        <a class="work-index-link" routerLink="/github"
          >Explore public repositories <span aria-hidden="true">↗</span></a
        >
      </section>

      <section class="lab-callout container" aria-labelledby="lab-callout-title">
        <div class="lab-callout__orb" aria-hidden="true">⌘</div>
        <div>
          <p class="eyebrow">05 / ENGINEERING LAB</p>
          <h2 id="lab-callout-title">See the thinking in action.</h2>
          <p>
            A dedicated space for synthetic, interactive engineering demonstrations across
            accounting, real-time communication, APIs and AI systems.
          </p>
        </div>
        <a appButton routerLink="/lab">Explore the lab <span aria-hidden="true">↗</span></a>
      </section>
      <section id="contact" class="contact-callout container" aria-labelledby="contact-title">
        <p class="eyebrow">06 / CONTACT</p>
        <h2 id="contact-title">Let's discuss the engineering work.</h2>
        <p>
          Explore the public work or use the verified professional profiles. A contact form is
          available when an approved email delivery destination is configured.
        </p>
        <a appButton routerLink="/connect"
          >Contact about a role <span aria-hidden="true">↗</span></a
        >
      </section>
    </main>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  readonly content = portfolioContent;
  readonly studies = caseStudies;
  readonly links = professionalLinks;
  readonly resumeNotice = signal(false);
}
