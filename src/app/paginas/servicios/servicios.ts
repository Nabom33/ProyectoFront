import {
  AfterViewInit,
  Component,
  ElementRef,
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

  @ViewChild('canvasVentas') private canvasVentas?: ElementRef<HTMLCanvasElement>;

  protected readonly periodo = signal<PeriodoVenta>('semana');
  private chart?: Chart;

  private readonly datosPorPeriodo: Record<
    PeriodoVenta,
    { etiquetas: string[]; cantidades: number[] }
  > = {
    semana: {
      etiquetas: [
        'Tratamiento antiacné',
        'Tratamiento antimanchas',
        'Hidratación con vitamina C',
        'Masaje facial relajante',
        'Diseño y laminado de cejas',
      ],
      cantidades: [8, 6, 10, 5, 7],
    },
    mes: {
      etiquetas: [
        'Tratamiento antiacné',
        'Tratamiento antimanchas',
        'Hidratación con vitamina C',
        'Masaje facial relajante',
        'Diseño y laminado de cejas',
      ],
      cantidades: [32, 25, 41, 22, 29],
    },
    anio: {
      etiquetas: [
        'Tratamiento antiacné',
        'Tratamiento antimanchas',
        'Hidratación con vitamina C',
        'Masaje facial relajante',
        'Diseño y laminado de cejas',
      ],
      cantidades: [290, 240, 385, 195, 275],
    },
  };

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

    const serie = this.datosPorPeriodo[this.periodo()];
    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: serie.etiquetas,
        datasets: [
          {
            label: `Unidades vendidas (${this.periodo()})`,
            data: serie.cantidades,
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
