import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./features/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        loadComponent: () => import('./features/admin/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'analitica',
        loadComponent: () => import('./features/admin/analitica/analitica.component').then(m => m.AnaliticaComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./features/admin/usuarios/usuarios.component').then(m => m.UsuariosComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'proyectos',
        loadComponent: () => import('./features/admin/proyectos/proyectos.component').then(m => m.ProyectosComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'revision',
        loadComponent: () => import('./features/admin/revision/revision.component').then(m => m.RevisionComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'mis-proyectos',
        loadComponent: () => import('./features/trabajador/mis-proyectos.component').then(m => m.MisProyectosComponent)
      },
      {
        path: 'proyecto/:id',
        loadComponent: () => import('./features/trabajador/proyecto-detalle.component').then(m => m.ProyectoDetalleComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
