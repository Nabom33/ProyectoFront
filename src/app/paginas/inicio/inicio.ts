import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Chart } from 'chart.js/auto';
import { TarjetaServicio } from '../../componentes/tarjeta-servicio/tarjeta-servicio';
import { Reveal } from '../../directivas/reveal';
import { Catalogo } from '../../servicios/catalogo';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, TarjetaServicio, Reveal],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('canvasPopulares')
  private canvasPopulares?: ElementRef<HTMLCanvasElement>;

  private graficaPopulares?: Chart;

  protected readonly destacados = inject(Catalogo).servicios().slice(0, 3);

  protected readonly beneficios = [
    {
      icono: '🌷',
      titulo: 'Productos suaves',
      texto: 'Fórmulas dermatológicamente probadas, aptas para piel sensible.',
    },
    {
      icono: '🫧',
      titulo: 'Ambiente relajante',
      texto: 'Música tranquila, aromas dulces y una cabina pensada para desconectarte.',
    },
    {
      icono: '💎',
      titulo: 'Atención personalizada',
      texto: 'Analizamos tu tipo de piel antes de cada tratamiento.',
    },
  ];

  protected readonly testimonios = [
    {
      nombre: 'Valeria R.',
      texto: 'Mi piel nunca había lucido tan suave. La mascarilla de rosas es mi favorita 🌸',
    },
    {
      nombre: 'Daniela M.',
      texto: 'Llegué estresada y salí renovada. El ambiente es súper bonito y tranquilo.',
    },
    {
      nombre: 'Fernanda L.',
      texto: 'El tratamiento antimanchas funcionó increíble, ¡súper recomendado!',
    },
  ];

  protected readonly actual = signal(0);

  private readonly serviciosGrafica = [
    'Tratamiento antiacné',
    'Tratamiento antimanchas',
    'Hidratación con vitamina C',
    'Masaje facial relajante',
    'Diseño y laminado de cejas',
    'Otros servicios',
  ];
  private readonly participacionServicios = [22, 18, 25, 12, 15, 8];

  constructor() {
    const id = setInterval(
      () => this.actual.update((i) => (i + 1) % this.testimonios.length),
      4000,
    );
    this.destroyRef.onDestroy(() => {
      clearInterval(id);
      this.graficaPopulares?.destroy();
    });
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasPopulares?.nativeElement;
    if (!canvas) return;

    this.graficaPopulares?.destroy();
    this.graficaPopulares = new Chart(canvas, {
      type: 'pie',
      data: {
        labels: this.serviciosGrafica,
        datasets: [
          {
            label: 'Participación (%)',
            data: this.participacionServicios,
            backgroundColor: [
              '#9b5de5',
              '#4361ee',
              '#72efdd',
              '#f15bb5',
              '#ff9ebb',
              '#c77dff',
            ],
            borderColor: '#ffffff',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.parsed}%`,
            },
          },
        },
      },
    });
  }

  irA(indice: number): void {
    this.actual.set(indice);
  }
}