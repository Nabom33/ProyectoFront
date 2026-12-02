import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadoCita } from '../../modelos/cita';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';
import { Directorio } from '../../servicios/directorio';
import { EventoTiempoReal, TiempoRealService } from '../../servicios/tiempo-real';

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel implements OnInit {
  protected readonly auth = inject(Autenticacion);
  protected readonly directorio = inject(Directorio);
  private readonly citas = inject(Citas);
  private readonly avisos = inject(Avisos);
  private readonly tiempoReal = inject(TiempoRealService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly hoy = new Date().toISOString().split('T')[0];
  private readonly urlWss = 'wss://tu-backend.com/ws/citas';

  protected readonly estadoSocket = signal<'conectado' | 'reconectando' | 'desconectado' | 'error'>(
    'desconectado',
  );
  protected readonly ultimoEvento = signal<EventoTiempoReal | null>(null);

  protected readonly esAdmin = this.auth.esAdmin;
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

  private readonly borradores = signal<Record<number, string>>({});

  ngOnInit(): void {
    this.tiempoReal.estado$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((estado) => {
      this.estadoSocket.set(estado);
    });

    this.tiempoReal.eventos$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((evento) => {
      this.ultimoEvento.set(evento);
      this.avisos.mostrar('🔄 Actualización recibida en tiempo real');
    });

    this.tiempoReal.conectar(this.urlWss);
  }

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
