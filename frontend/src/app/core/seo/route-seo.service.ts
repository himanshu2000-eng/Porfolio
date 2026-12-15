import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { visibleCaseStudies } from '../../content/case-studies';

interface PageSeo {
  title: string;
  description: string;
  indexable: boolean;
}

const owner = 'Himanshu Gondaliya';
const homeSeo: PageSeo = {
  title: `${owner} | Python Backend & Product Engineer`,
  description:
    'Himanshu Gondaliya is a Python Backend & Product Engineer working with FastAPI, Angular, Flutter, APIs and real-time systems.',
  indexable: true,
};
const unavailableProjectSeo: PageSeo = {
  title: `Project Review Unavailable | ${owner}`,
  description: 'This project draft is unavailable in the public portfolio.',
  indexable: false,
};
const pages: Record<string, PageSeo> = {
  '/': homeSeo,
  '/lab': {
    title: `Engineering Lab | ${owner}`,
    description:
      'Explore synthetic accounting, WebSocket, API and AI demonstrations built for this engineering portfolio.',
    indexable: true,
  },
  '/github': {
    title: `Public GitHub Repositories | ${owner}`,
    description: 'Browse public repositories from the owner-supplied GitHub profile.',
    indexable: true,
  },
  '/connect': {
    title: `Professional Contact | ${owner}`,
    description:
      'Find verified professional profile links and contact options for Himanshu Gondaliya.',
    indexable: true,
  },
  '/work': {
    title: `Case Study Drafts | ${owner}`,
    description:
      'Owner-named case study scopes with engineering narratives pending publication review.',
    indexable: false,
  },
  '/lab/accounting': {
    title: `Synthetic Accounting Simulator | ${owner}`,
    description: 'Try an educational, synthetic INR accounting ledger and journal demonstration.',
    indexable: true,
  },
  '/lab/realtime': {
    title: `WebSocket Engineering Lab | ${owner}`,
    description:
      'Explore two isolated synthetic WebSocket clients, receipts, presence and connection states.',
    indexable: true,
  },
  '/lab/api': {
    title: `FastAPI Playground | ${owner}`,
    description: 'Inspect portfolio-owned demonstration endpoints and actual API responses.',
    indexable: true,
  },
  '/lab/assistant': {
    title: `Grounded Portfolio Assistant | ${owner}`,
    description:
      'Explore approved-content retrieval with clearly labeled offline and provider states.',
    indexable: true,
  },
  '/lab/agent': {
    title: `Tool Calling Playground | ${owner}`,
    description:
      'Inspect bounded, allowlisted tool calls over public portfolio and synthetic data.',
    indexable: true,
  },
};

for (const study of visibleCaseStudies) {
  pages[`${study.index === '04' || study.index === '05' ? '/projects' : '/work'}/${study.slug}`] = {
    title: `${study.title} · Case Study Draft | ${owner}`,
    description: study.introduction,
    indexable: false,
  };
}

@Injectable({ providedIn: 'root' })
export class RouteSeoService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.update(event.urlAfterRedirects);
    });
  }

  private update(url: string): void {
    const path = (url.split(/[?#]/, 1)[0] ?? '/').replace(/\/$/, '') || '/';
    const seo = pages[path] ?? (path.startsWith('/projects/') ? unavailableProjectSeo : homeSeo);
    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({
      name: 'robots',
      content: seo.indexable ? 'index,follow' : 'noindex,follow',
    });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    const origin = this.document
      .querySelector<HTMLMetaElement>('meta[name="portfolio-site-origin"]')
      ?.content.replace(/\/$/, '');
    if (origin?.startsWith('https://')) {
      const absolute = origin + (path === '/' ? '/' : `${path}/`);
      let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = this.document.createElement('link');
        canonical.rel = 'canonical';
        this.document.head.appendChild(canonical);
      }
      canonical.href = absolute;
      this.meta.updateTag({ property: 'og:url', content: absolute });
    }
  }
}
