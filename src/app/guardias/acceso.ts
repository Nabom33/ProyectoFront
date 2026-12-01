import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Autenticacion } from '../servicios/autenticacion';

/** Solo clientes con sesión. Visitantes → login; personal → su panel. */
export const soloClientes: CanActivateFn = (_ruta, estado) => {
  const auth = inject(Autenticacion);
  const router = inject(Router);
  if (auth.esCliente()) return true;
  if (auth.esPersonal()) return router.createUrlTree(['/panel']);
  return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};

/** Solo personal con sesión. Clientes → su cuenta; visitantes → login. */
export const soloPersonal: CanActivateFn = (_ruta, estado) => {
  const auth = inject(Autenticacion);
  const router = inject(Router);
  if (auth.esPersonal()) return true;
  if (auth.esCliente()) return router.createUrlTree(['/cuenta']);
  return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};

/** Para /login: si ya hay sesión, manda a la página que le toca. */
export const soloVisitantes: CanActivateFn = () => {
  const auth = inject(Autenticacion);
  const router = inject(Router);
  return auth.autenticado() ? router.createUrlTree([auth.rutaInicio()]) : true;
};
