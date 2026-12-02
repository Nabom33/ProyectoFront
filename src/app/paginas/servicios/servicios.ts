import {
  AfterViewInit,
  Component,
  ElementRef,
  effect,
  inject,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart } from 'chart.js/auto';
import { TarjetaServicio } from '../../componentes/tarjeta-servicio/tarjeta-servicio';
import { Tablas } from '../tablas/tablas';
import { Autenticacion } from '../../servicios/autenticacion';
import { Catalogo } from '../../servicios/catalogo';
import { Citas } from '../../servicios/citas';

export type PeriodoVenta = 'semana' | 'mes' | 'anio';

@Component({
  selector: 'app-servicios',
  imports: [FormsModule, TarjetaServicio, Tablas],
  templateUrl: './servicios.html',
  styleUrl: './servicios.css',
})
export class Servicios implements AfterViewInit, OnDestroy {
  protected readonly catalogo = inject(Catalogo);
  protected readonly auth = inject(Autenticacion);
  protected readonly citas = inject(Citas);

  @ViewChild('canvasVentas') private canvasVentas?: ElementRef<HTMLCanvasElement>;

  protected readonly periodo = signal<PeriodoVenta>('semana');
  private chart?: Chart;

  constructor() {
    effect(() => {
      this.citas.agendadas();
      if (this.canvasVentas) this.renderizarGrafica();
    });
  }

  ngAfterViewInit(): void {
    this.renderizarGrafica();
  }

  cambiarPeriodo(nuevoPeriodo: PeriodoVenta): void {
    this.periodo.set(nuevoPeriodo);
    this.renderizarGrafica();
  }

  private renderizarGrafica(): void {
    const canvas = this.canvasVentas?.nativeElement;
    if (!canvas) return;

    const hoy = new Date();
    const desde = new Date(hoy);
    if (this.periodo() === 'semana') desde.setDate(hoy.getDate() - 6);
    if (this.periodo() === 'mes') desde.setDate(1);
    if (this.periodo() === 'anio') desde.setMonth(0, 1);
    const desdeTexto = desde.toISOString().slice(0, 10);
    const hastaTexto = hoy.toISOString().slice(0, 10);
    const reservasPorServicio = new Map<string, number>();
    for (const cita of this.citas.agendadas()) {
      if (
        cita.estado === 'Cancelada' ||
        cita.fecha < desdeTexto ||
        cita.fecha > hastaTexto
      ) {
        continue;
      }
      for (const servicio of cita.servicios) {
        reservasPorServicio.set(servicio, (reservasPorServicio.get(servicio) ?? 0) + 1);
      }
    }

    const entradas =
      reservasPorServicio.size > 0
        ? [...reservasPorServicio.entries()].sort((a, b) => b[1] - a[1])
        : [['Sin reservas', 0] as [string, number]];
    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: entradas.map(([nombre]) => nombre),
        datasets: [
          {
            label: `Reservas (${this.periodo()})`,
            data: entradas.map(([, cantidad]) => cantidad),
            backgroundColor: '#d95b96',
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
