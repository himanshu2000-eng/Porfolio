import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((module) => module.HomePage),
  },
  {
    path: 'lab',
    loadComponent: () => import('./features/lab/lab.page').then((module) => module.LabPage),
  },
  {
    path: 'lab/accounting',
    loadComponent: () =>
      import('./features/accounting/accounting.page').then((module) => module.AccountingPage),
  },
  {
    path: 'lab/realtime',
    loadComponent: () =>
      import('./features/realtime/realtime.page').then((module) => module.RealtimePage),
  },
  {
    path: 'lab/api',
    loadComponent: () =>
      import('./features/api-playground/api-playground.page').then(
        (module) => module.ApiPlaygroundPage,
      ),
  },
  {
    path: 'lab/assistant',
    loadComponent: () =>
      import('./features/assistant/assistant.page').then((module) => module.AssistantPage),
  },
  {
    path: 'lab/agent',
    loadComponent: () => import('./features/agent/agent.page').then((module) => module.AgentPage),
  },
  {
    path: 'github',
    loadComponent: () =>
      import('./features/github/github.page').then((module) => module.GitHubPage),
  },
  {
    path: 'connect',
    loadComponent: () =>
      import('./features/connect/connect.page').then((module) => module.ConnectPage),
  },
  {
    path: 'work',
    loadComponent: () =>
      import('./features/case-studies/case-studies.page').then((module) => module.CaseStudiesPage),
  },
  {
    path: 'work/:slug',
    loadComponent: () =>
      import('./features/case-studies/case-study-detail.page').then(
        (module) => module.CaseStudyDetailPage,
      ),
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./features/case-studies/case-study-detail.page').then(
        (module) => module.CaseStudyDetailPage,
      ),
  },
  { path: '**', redirectTo: '' },
];
