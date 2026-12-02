import { CurrencyPipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Chart } from 'chart.js/auto';
import { Reveal } from '../../directivas/reveal';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';
import { Directorio } from '../../servicios/directorio';

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado';

@Component({
  selector: 'app-reservar',
  imports: [FormsModule, RouterLink, CurrencyPipe, Reveal],
  templateUrl: './reservar.html',
  styleUrl: './reservar.css',
})
export class Reservar implements AfterViewInit {
  protected readonly citas = inject(Citas);
  protected readonly directorio = inject(Directorio);
  private readonly auth = inject(Autenticacion);
  private readonly avisos = inject(Avisos);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('canvasHorasPico')
  private canvasHorasPico?: ElementRef<HTMLCanvasElement>;

  private graficaPico?: Chart;

  nombre = signal(
    `${this.auth.sesion()?.nombre ?? ''} ${this.auth.sesion()?.apellidos ?? ''}`.trim(),
  );
  telefono = signal(this.auth.sesion()?.telefono ?? '');
  fecha = signal('');
  hora = signal('');
  personalId = signal<number | null>(null);
  error = signal('');

  protected readonly misCitas = computed(() =>
    this.citas.deCliente(this.auth.sesion()?.email ?? ''),
  );

  protected readonly horas = [
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
  ];
  protected readonly hoy = new Date().toISOString().split('T')[0];

  protected readonly diaSeleccionado = signal<DiaSemana>('viernes');

  private readonly ocupacionPorDia: Record<DiaSemana, number[]> = {
    lunes: [2, 3, 2, 1, 3, 4, 5, 3],
    martes: [3, 4, 3, 2, 3, 5, 6, 4],
    miercoles: [2, 5, 4, 2, 4, 6, 7, 5],
    jueves: [4, 4, 5, 3, 5, 7, 8, 6],
    viernes: [3, 5, 4, 2, 6, 8, 9, 8],
    sabado: [6, 8, 9, 7, 8, 9, 7, 5],
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.graficaPico?.destroy();
    });
  }

  ngAfterViewInit(): void {
    this.renderizarGraficaPico();
  }

  cambiarDia(nuevoDia: DiaSemana): void {
    this.diaSeleccionado.set(nuevoDia);
    this.renderizarGraficaPico();
  }

  private renderizarGraficaPico(): void {
    const canvas = this.canvasHorasPico?.nativeElement;
    if (!canvas) return;

    const datosDia = this.ocupacionPorDia[this.diaSeleccionado()];
    const coloresBarras = datosDia.map((citas) => (citas >= 6 ? '#d95b96' : '#e5b8d0'));

    this.graficaPico?.destroy();
    this.graficaPico = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.horas,
        datasets: [
          {
            label: `Ocupación (${this.diaSeleccionado()})`,
            data: datosDia,
            backgroundColor: coloresBarras,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `Ocupación: ${ctx.parsed.y} citas agendadas`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 2,
            },
            title: {
              display: true,
              text: 'Nivel de ocupación',
            },
          },
          x: {
            title: {
              display: true,
              text: 'Hora del día',
            },
          },
        },
      },
    });
  }

  confirmar(): void {
    if (this.citas.seleccion().length === 0) {
      this.error.set('Elige al menos un servicio 💗');
      return;
    }
    if (this.nombre().trim().length < 3) {
      this.error.set('Escribe tu nombre completo');
      return;
    }
    if (!/^\d{10}$/.test(this.telefono().trim())) {
      this.error.set('Tu teléfono debe tener 10 dígitos');
      return;
    }
    if (this.fecha() === '' || this.fecha() < this.hoy) {
      this.error.set('Elige una fecha válida');
      return;
    }
    if (this.hora() === '') {
      this.error.set('Elige una hora');
      return;
    }
    const personal = this.directorio.integrantes().find((p) => p.id === this.personalId());
    if (!personal) {
      this.error.set('Elige el personal que te atenderá');
      return;
    }

    this.citas.confirmar({
      nombre: this.nombre().trim(),
      telefono: this.telefono().trim(),
      correo: this.auth.sesion()?.email ?? '',
      fecha: this.fecha(),
      hora: this.hora(),
      personal: `${personal.nombre} ${personal.apellidos}`,
    });
    this.avisos.mostrar('🎉 ¡Cita agendada! Te esperamos');
    this.fecha.set('');
    this.hora.set('');
    this.personalId.set(null);
    this.error.set('');
  }
}
