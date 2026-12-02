import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';
import { Directorio } from '../../servicios/directorio';

@Component({
  selector: 'app-cuenta',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cuenta.html',
  styleUrl: './cuenta.css',
})
export class Cuenta {
  protected readonly auth = inject(Autenticacion);
  private readonly directorio = inject(Directorio);
  protected readonly citas = inject(Citas);
  private readonly avisos = inject(Avisos);

  protected readonly tiposPiel = ['Normal', 'Seca', 'Grasa', 'Mixta', 'Sensible'];

  protected readonly cliente = computed(() =>
    this.directorio.clientes().find((c) => c.id === this.auth.sesion()?.id),
  );
  protected readonly misCitas = computed(() =>
    this.citas.deCliente(this.auth.sesion()?.email ?? ''),
  );
  protected readonly proximas = computed(
    () =>
      this.misCitas().filter((c) => c.estado === 'Pendiente' || c.estado === 'Confirmada').length,
  );
  protected readonly gastado = computed(() =>
    this.misCitas()
      .filter((c) => c.estado === 'Completada')
      .reduce((s, c) => s + c.total, 0),
  );

  elegirPiel(tipo: string): void {
    const c = this.cliente();
    if (!c) return;
    this.directorio.actualizarTipoPiel(c.id, tipo).subscribe((fallo) => {
      this.avisos.mostrar(fallo ?? '✨ Tipo de piel actualizado');
    });
  }

  cancelar(id: number): void {
    this.citas.cancelar(id).subscribe((fallo) => {
      this.avisos.mostrar(fallo ?? 'Cita cancelada');
    });
  }
}
