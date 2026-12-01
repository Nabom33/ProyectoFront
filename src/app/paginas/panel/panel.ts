import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { EstadoCita } from '../../modelos/cita';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';
import { Directorio } from '../../servicios/directorio';

@Component({
  selector: 'app-panel',
  imports: [CurrencyPipe],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel {
  protected readonly auth = inject(Autenticacion);
  protected readonly directorio = inject(Directorio);
  private readonly citas = inject(Citas);
  private readonly avisos = inject(Avisos);

  private readonly hoy = new Date().toISOString().split('T')[0];

  protected readonly esAdmin = computed(() => this.auth.sesion()?.tipoUsuario === 'ADMIN');
  protected readonly cabina = computed(() =>
    this.directorio.cabinaDe(this.auth.sesion()?.cabinaId),
  );

  protected readonly agenda = computed(() =>
    [...this.citas.agendadas()].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)),
  );
  protected readonly pendientes = computed(
    () => this.agenda().filter((c) => c.estado === 'Pendiente').length,
  );
  protected readonly citasHoy = computed(
    () => this.agenda().filter((c) => c.fecha === this.hoy && c.estado !== 'Cancelada').length,
  );
  protected readonly ingresos = computed(() =>
    this.agenda()
      .filter((c) => c.estado === 'Completada')
      .reduce((s, c) => s + c.total, 0),
  );

  // Notas de piel (tabla cliente_cosmetologo): borrador mientras se escribe
  private readonly borradores = signal<Record<number, string>>({});

  notaActual(clienteId: number): string {
    return this.borradores()[clienteId] ?? this.directorio.notaDe(clienteId);
  }

  escribir(clienteId: number, evento: Event): void {
    const texto = (evento.target as HTMLTextAreaElement).value;
    this.borradores.update((b) => ({ ...b, [clienteId]: texto }));
  }

  guardarNota(clienteId: number): void {
    const s = this.auth.sesion();
    if (!s) return;
    this.directorio.guardarNota(clienteId, s.id, this.notaActual(clienteId));
    this.avisos.mostrar('📝 Nota guardada');
  }

  cambiar(id: number, estado: EstadoCita): void {
    this.citas.cambiarEstado(id, estado);
    this.avisos.mostrar(`Cita ${estado.toLowerCase()}`);
  }
}
