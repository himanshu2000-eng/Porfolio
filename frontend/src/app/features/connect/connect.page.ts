import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { portfolioContent } from '../../content/portfolio-content';
import { professionalLinks } from '../../content/professional-links';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { FieldDirective } from '../../shared/ui/field.directive';

@Component({
  selector: 'app-connect-page',
  imports: [RouterLink, ButtonDirective, FieldDirective],
  template: `
    <main id="main" class="connect container">
      <nav aria-label="Breadcrumb"><a routerLink="/">← Overview</a></nav>
      <header class="connect__hero">
        <p class="eyebrow">PROFESSIONAL CONTACT</p>
        <h1>Let's discuss the<br /><span>engineering work.</span></h1>
        <p>
          Recruiting for a backend or product engineering role? Review the public work, connect
          professionally, or send a concise note when delivery is available.
        </p>
      </header>
      <div class="connect__grid">
        <section class="connect__panel" aria-labelledby="profiles-title">
          <p class="eyebrow">01 / PUBLIC PROFILES</p>
          <h2 id="profiles-title">Start with the work.</h2>
          <a [href]="links.github" target="_blank" rel="noopener noreferrer">GitHub profile ↗</a>
          <a routerLink="/github">Browse public repositories ↗</a>
          <a [href]="links.linkedin" target="_blank" rel="noopener noreferrer"
            >LinkedIn profile ↗</a
          >
          <div class="connect__resume">
            <h3>Resume</h3>
            @if (content.resumeUrl; as url) {
              <p>Approved version {{ content.resumeVersion }}</p>
              <div class="connect__resume-links">
                <a [href]="url" target="_blank" rel="noopener noreferrer">View resume ↗</a
                ><a [href]="url" download>Download resume ↓</a>
              </div>
            } @else {
              <p>
                An approved resume PDF has not been supplied yet. Viewing and download will be
                enabled after review.
              </p>
            }
          </div>
        </section>
        <section class="connect__panel" aria-labelledby="form-title">
          <p class="eyebrow">02 / CONTACT FORM</p>
          <h2 id="form-title">Send a focused note.</h2>
          @if (availability() === 'unavailable') {
            <p class="connect__state" role="status">
              Email delivery is not configured. Please use the verified LinkedIn profile above for
              now.
            </p>
          } @else if (availability() === 'loading') {
            <p class="connect__state" role="status">Checking delivery availability…</p>
          }
          <form (submit)="submit($event)" novalidate>
            <label for="contact-name">Name</label
            ><input
              appField
              id="contact-name"
              name="name"
              autocomplete="name"
              maxlength="80"
              [value]="name()"
              (input)="name.set(value($event))"
              required
            />
            <label for="contact-email">Email</label
            ><input
              appField
              id="contact-email"
              name="email"
              type="email"
              autocomplete="email"
              maxlength="254"
              [value]="email()"
              (input)="email.set(value($event))"
              required
            />
            <label for="contact-subject">Subject</label
            ><input
              appField
              id="contact-subject"
              name="subject"
              maxlength="100"
              [value]="subject()"
              (input)="subject.set(value($event))"
              required
            />
            <label for="contact-message">Message</label
            ><textarea
              appField
              id="contact-message"
              name="message"
              rows="6"
              maxlength="1200"
              [value]="message()"
              (input)="message.set(value($event))"
              required
            ></textarea>
            <div class="connect__honeypot" aria-hidden="true">
              <label for="contact-website">Website</label
              ><input
                id="contact-website"
                name="website"
                tabindex="-1"
                autocomplete="off"
                [value]="website()"
                (input)="website.set(value($event))"
              />
            </div>
            <p class="connect__privacy">
              Your note is used only to respond to your inquiry. This site does not store form
              submissions; the configured email provider processes delivery. Avoid confidential or
              sensitive information.
            </p>
            <button
              appButton
              type="submit"
              [disabled]="availability() !== 'available' || sending()"
            >
              {{ sending() ? 'Sending…' : 'Send message' }}
            </button>
            @if (error()) {
              <p class="connect__error" role="alert">{{ error() }}</p>
            }
            @if (success()) {
              <p class="connect__success" role="status">{{ success() }}</p>
            }
          </form>
        </section>
      </div>
    </main>
  `,
  styleUrl: './connect.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectPage implements OnInit {
  readonly content = portfolioContent;
  readonly links = professionalLinks;
  readonly availability = signal<'loading' | 'available' | 'unavailable'>('loading');
  readonly name = signal('');
  readonly email = signal('');
  readonly subject = signal('');
  readonly message = signal('');
  readonly website = signal('');
  readonly sending = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  ngOnInit(): void {
    void this.loadStatus();
  }
  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  private async loadStatus(): Promise<void> {
    try {
      const response = await fetch('/api/v1/contact/status', { cache: 'no-store' });
      if (!response.ok) throw new Error('unavailable');
      const status = (await response.json()) as { available: boolean };
      this.availability.set(status.available ? 'available' : 'unavailable');
    } catch {
      this.availability.set('unavailable');
    }
  }
  async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending() || this.availability() !== 'available') return;
    const name = this.name().trim(),
      email = this.email().trim(),
      subject = this.subject().trim(),
      message = this.message().trim();
    if (
      name.length < 2 ||
      subject.length < 4 ||
      message.length < 20 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      this.error.set('Enter a valid name, email, subject and message of at least 20 characters.');
      this.success.set('');
      return;
    }
    this.error.set('');
    this.success.set('');
    this.sending.set(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch('/api/v1/contact/submit', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website: this.website() }),
        signal: controller.signal,
      });
      if (!response.ok) {
        this.error.set(
          response.status === 429
            ? 'Too many requests. Please wait before trying again.'
            : response.status === 503
              ? 'Email delivery is unavailable right now. Use LinkedIn to connect.'
              : 'The message could not be delivered. Please try again later.',
        );
        return;
      }
      const result = (await response.json()) as { status?: string };
      if (result.status !== 'accepted') throw new Error('not accepted');
      this.success.set('Your message was accepted by the email delivery provider. Thank you.');
      this.name.set('');
      this.email.set('');
      this.subject.set('');
      this.message.set('');
    } catch (reason) {
      this.error.set(
        (reason as Error).name === 'AbortError'
          ? 'Delivery timed out. Please try again later.'
          : 'The message could not be delivered. Please try again later.',
      );
    } finally {
      clearTimeout(timeout);
      this.sending.set(false);
    }
  }
}
