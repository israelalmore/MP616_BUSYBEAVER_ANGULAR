import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { Home } from './pages/home/home';
import { NurseDetail } from './pages/nurse-detail/nurse-detail';
import { NurseList } from './pages/nurse-list/nurse-list';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { Register } from './pages/register/register';
import { Search } from './pages/search/search';

export const routes: Routes = [
  { path: '', component: Home, title: 'Home | Busy Beaver' },
  { path: 'registry', component: NurseList, title: 'Registro de enfermería | Busy Beaver' },
  { path: 'nurse/:id', component: NurseDetail, title: 'Perfil profesional | Busy Beaver' },
  { path: 'login', component: Login, title: 'Login | Busy Beaver' },
  { path: 'register', component: Register, title: 'Crear cuenta | Busy Beaver' },
  { path: 'profile', component: Profile, canActivate: [authGuard], title: 'Mi perfil | Busy Beaver' },
  { path: 'search', component: Search, title: 'Search | Busy Beaver' },
  { path: '**', redirectTo: '' },
];