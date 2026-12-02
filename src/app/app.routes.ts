import { Routes } from '@angular/router';
import { soloClientes, soloPersonal, soloVisitantes } from './guardias/acceso';
import { Cuenta } from './paginas/cuenta/cuenta';
import { Equipo } from './paginas/equipo/equipo';
import { Inicio } from './paginas/inicio/inicio';
import { Login } from './paginas/iniciarSesion/login';
import { Panel } from './paginas/panel/panel';
import { Reservar } from './paginas/reservar/reservar';
import { Ubicacion } from './paginas/ubicacion/ubicacion';

import { Servicios } from './paginas/servicios/servicios';
export const routes: Routes = [
  { path: '', component: Inicio, title: 'Mapache Glam | Inicio' },
  { path: 'servicios', component: Servicios, title: 'Mapache Glam | Servicios' },
  { path: 'equipo', component: Equipo, title: 'Mapache Glam | Nuestro equipo' },
  { path: 'ubicacion', component: Ubicacion, title: 'Mapache Glam | Ubicación' },
  {
    path: 'login',
    component: Login,
    canActivate: [soloVisitantes],
    title: 'Mapache Glam | Iniciar sesión',
  },

  {
    path: 'reservar',
    component: Reservar,
    canActivate: [soloClientes],
    title: 'Mapache Glam | Reservar',
  },
  {
    path: 'cuenta',
    component: Cuenta,
    canActivate: [soloClientes],
    title: 'Mapache Glam | Mi cuenta',
  },

  {
    path: 'panel',
    component: Panel,
    canActivate: [soloPersonal],
    title: 'Mapache Glam | Panel del equipo',
  },
  {
    path: 'panel/metricas',
    loadComponent: () => import('./paginas/panel/panel').then((m) => m.Panel),
  },
  {
    path: 'aviso-privacidad',
    loadComponent: () => import('./paginas/cuenta/cuenta').then((m) => m.Cuenta),
  },

  { path: '**', redirectTo: '' },
];
