import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { professionalLinks } from '../../content/professional-links';
import { ButtonDirective } from '../../shared/ui/button.directive';

interface Repository {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  updated_at: string | null;
  featured: boolean;
}
interface GitHubSnapshot {
  state: 'fresh' | 'stale' | 'unavailable';
  profile_url: string;
  repositories: Repository[];
  featured_selection: string;
  fetched_at: string | null;
  retry_after_seconds?: number;
}

@Component({
  selector: 'app-github-page',
  imports: [RouterLink, ButtonDirective],
  template: `
    <main id="main" class="github container">
      <nav aria-label="Breadcrumb"><a routerLink="/">← Overview</a></nav>
      <header class="github__hero">
        <p class="eyebrow">PUBLIC CODE / GITHUB</p>
        <h1>Open repositories.<br /><span>Current source.</span></h1>
        <p>
          Public repositories from the verified profile. Descriptions, languages and update dates
          come from GitHub's public API. No contribution counts or private repositories are
          inferred.
        </p>
        <a appButton [href]="links.github" target="_blank" rel="noopener noreferrer"
          >Open GitHub profile ↗</a
        >
      </header>
      @if (loading()) {
        <p class="github__state" role="status">Loading public repositories…</p>
      } @else if (snapshot(); as data) {
        @if (data.state === 'unavailable') {
          <div class="github__state" role="status">
            <strong>Repository data is temporarily unavailable.</strong>
            <p>The verified profile link above remains available. Try this page again later.</p>
          </div>
        } @else {
          @if (data.state === 'stale') {
            <p class="github__state" role="status">
              Showing cached public data while GitHub is unavailable or rate limited. Update dates
              below are GitHub's repository dates.
            </p>
          }
          <section aria-labelledby="featured-title">
            <div class="github__section-heading">
              <div>
                <p class="eyebrow">01 / FEATURED</p>
                <h2 id="featured-title">Recently updated.</h2>
              </div>
              <p>{{ data.featured_selection }} · selected automatically</p>
            </div>
            <div class="github__grid">
              @for (repo of featured(); track repo.url) {
                <article class="github__card">
                  <p class="eyebrow">PUBLIC REPOSITORY</p>
                  <h3>
                    <a [href]="repo.url" target="_blank" rel="noopener noreferrer"
                      >{{ repo.name }} ↗</a
                    >
                  </h3>
                  <p>{{ repo.description || 'No public description provided.' }}</p>
                  <div class="github__meta">
                    <span>{{ repo.language || 'Language not listed' }}</span><span
                      >Updated {{ date(repo.updated_at) }}</span
                    >
                  </div>
                </article>
              } @empty {
                <p>No public repositories were returned.</p>
              }
            </div>
          </section>
          <section aria-labelledby="all-title">
            <div class="github__section-heading">
              <div>
                <p class="eyebrow">02 / REPOSITORIES</p>
                <h2 id="all-title">All returned public repos.</h2>
              </div>
              <p>{{ data.repositories.length }} public repositories in this response</p>
            </div>
            <ul class="github__list">
              @for (repo of data.repositories; track repo.url) {
                <li>
                  <div>
                    <a [href]="repo.url" target="_blank" rel="noopener noreferrer"
                      >{{ repo.name }} ↗</a
                    >
                    <p>{{ repo.description || 'No public description provided.' }}</p>
                  </div>
                  <div class="github__meta">
                    <span>{{ repo.language || 'Language not listed' }}</span><span
                      >Updated {{ date(repo.updated_at) }}</span
                    >
                  </div>
                </li>
              } @empty {
                <li>No public repositories were returned.</li>
              }
            </ul>
          </section>
          <p class="github__foot">
            GitHub public API data · cached by this site for up to 15 minutes. Stale results can
            appear briefly during an upstream failure. The list is limited to the first 100 owner
            repositories.
          </p>
        }
      }
      <a routerLink="/connect">Contact about an engineering role ↗</a>
    </main>
  `,
  styleUrl: './github.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GitHubPage implements OnInit {
  readonly links = professionalLinks;
  readonly loading = signal(true);
  readonly snapshot = signal<GitHubSnapshot | null>(null);
  readonly featured = computed(
    () => this.snapshot()?.repositories.filter((repo) => repo.featured) ?? [],
  );
  ngOnInit(): void {
    void this.load();
  }
  date(value: string | null): string {
    return value?.slice(0, 10) || 'Not provided';
  }
  private async load(): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch('/api/v1/integrations/github', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('GitHub endpoint unavailable');
      this.snapshot.set((await response.json()) as GitHubSnapshot);
    } catch {
      this.snapshot.set({
        state: 'unavailable',
        profile_url: this.links.github,
        repositories: [],
        featured_selection: 'Three most recently updated public repositories',
        fetched_at: null,
      });
    } finally {
      clearTimeout(timeout);
      this.loading.set(false);
    }
  }
}
