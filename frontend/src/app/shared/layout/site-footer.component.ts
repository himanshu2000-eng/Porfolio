import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { portfolioContent } from '../../content/portfolio-content';
import { professionalLinks } from '../../content/professional-links';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <div>
          <p class="site-footer__brand">{{ content.name }}<span>.</span></p>
          <p>{{ content.title }}</p>
        </div>
        <nav aria-label="Footer navigation">
          <a routerLink="/">Overview</a>
          <a routerLink="/" fragment="profile">Profile</a>
          <a routerLink="/lab">Engineering Lab</a>
          <a routerLink="/work">Case studies</a>
          <a routerLink="/github">Public repositories</a>
          <a routerLink="/connect">Contact</a>
          <a [href]="links.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        </nav>
        <p class="site-footer__note">Built to explain the engineering behind the work.</p>
      </div>
    </footer>
  `,
  styleUrl: './site-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  readonly content = portfolioContent;
  readonly links = professionalLinks;
}
