import { RenderMode, ServerRoute } from '@angular/ssr';
import { visibleCaseStudies } from './content/case-studies';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'work/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return visibleCaseStudies
        .filter((study) => study.publicationStatus === 'owner-review')
        .map(({ slug }) => ({ slug }));
    },
  },
  {
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return visibleCaseStudies
        .filter((study) => study.publicationStatus === 'internal-review')
        .map(({ slug }) => ({ slug }));
    },
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
