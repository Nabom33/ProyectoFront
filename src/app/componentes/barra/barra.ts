import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';

@Component({
  selector: 'app-barra',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './barra.html',
  styleUrl: './barra.css',
})
export class Barra {
  protected readonly citas = inject(Citas);
  protected readonly auth = inject(Autenticacion);
  private readonly router = inject(Router);
  private readonly avisos = inject(Avisos);
  protected readonly abierto = signal(false);

  alternar(): void {
    this.abierto.update((v) => !v);
  }

  cerrar(): void {
    this.abierto.set(false);
  }

  salir(): void {
    this.auth.cerrar();
    this.cerrar();
    this.avisos.mostrar('Sesión cerrada. ¡Hasta pronto! 🦝');
    this.router.navigateByUrl('/');
  }
}
