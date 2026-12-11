import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonDirective } from '../ui/button.directive';
import { portfolioContent } from '../../content/portfolio-content';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, ButtonDirective],
  template: `
    <header class="site-header">
      <div class="site-header__inner container">
        <a
          class="brand"
          routerLink="/"
          [attr.aria-label]="content.name + ', home'"
          (click)="closeMenu()"
        >
          <span class="brand__mark" aria-hidden="true">H<span>G</span></span>
          <span class="brand__name"
            >{{ content.name.split(' ')[0] }}<span class="brand__dot">.</span></span
          >
        </a>

        <nav class="site-header__nav" aria-label="Primary navigation">
          <a routerLink="/" fragment="profile">Profile</a>
          <a routerLink="/" fragment="skills">Skills</a>
          <a routerLink="/work" routerLinkActive="is-active">Work</a>
          <a routerLink="/lab" routerLinkActive="is-active">Engineering Lab</a>
          <a routerLink="/github" routerLinkActive="is-active">GitHub</a>
          <a routerLink="/connect" routerLinkActive="is-active">Contact</a>
        </nav>

        <a
          appButton
          variant="outline"
          size="small"
          class="site-header__action"
          routerLink="/connect"
        >
          Let's connect <span aria-hidden="true">↗</span>
        </a>

        <button
          #menuButton
          class="site-header__menu-button"
          type="button"
          aria-label="Toggle navigation"
          aria-controls="mobile-navigation"
          [attr.aria-expanded]="menuOpen()"
          (click)="menuOpen.update((open) => !open)"
        >
          <span></span><span></span>
        </button>
      </div>
      <nav
        id="mobile-navigation"
        class="site-header__mobile"
        aria-label="Mobile navigation"
        [hidden]="!menuOpen()"
      >
        <a routerLink="/" fragment="profile" (click)="closeMenu()"
          >Profile <span aria-hidden="true">↗</span></a
        >
        <a routerLink="/" fragment="skills" (click)="closeMenu()"
          >Skills <span aria-hidden="true">↗</span></a
        >
        <a routerLink="/work" (click)="closeMenu()">Work <span aria-hidden="true">↗</span></a>
        <a routerLink="/lab" (click)="closeMenu()"
          >Engineering Lab <span aria-hidden="true">↗</span></a
        >
        <a routerLink="/github" (click)="closeMenu()">GitHub <span aria-hidden="true">↗</span></a>
        <a routerLink="/connect" (click)="closeMenu()">Contact <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  `,
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeaderComponent {
  readonly content = portfolioContent;
  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;
  readonly menuOpen = signal(false);

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) {
      this.closeMenu();
      this.menuButton?.nativeElement.focus();
    }
  }
}
