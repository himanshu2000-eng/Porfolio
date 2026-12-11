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
  { path: '**', redirectTo: '' },
];
