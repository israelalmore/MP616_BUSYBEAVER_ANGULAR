import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((module) => module.Home),
    title: 'Home | Busy Beaver',
  },
  {
    path: 'registry',
    loadComponent: () => import('./pages/nurse-list/nurse-list').then((module) => module.NurseList),
    title: 'Registro de enfermería | Busy Beaver',
  },
  {
    path: 'nurse/:id',
    loadComponent: () =>
      import('./pages/nurse-detail/nurse-detail').then((module) => module.NurseDetail),
    title: 'Perfil profesional | Busy Beaver',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((module) => module.Login),
    title: 'Login | Busy Beaver',
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then((module) => module.Register),
    title: 'Crear cuenta | Busy Beaver',
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile').then((module) => module.Profile),
    canActivate: [authGuard],
    title: 'Mi perfil | Busy Beaver',
  },
  {
    path: 'search',
    loadComponent: () => import('./pages/search/search').then((module) => module.Search),
    title: 'Search | Busy Beaver',
  },
  { path: '**', redirectTo: '' },
];
