import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TarjetaServicio } from '../../componentes/tarjeta-servicio/tarjeta-servicio';
import { Reveal } from '../../directivas/reveal';
import { Catalogo } from '../../servicios/catalogo';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, TarjetaServicio, Reveal],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  private readonly destroyRef = inject(DestroyRef);

  // Los 3 primeros servicios como "favoritos de la casa"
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

  constructor() {
    // Carrusel automático de testimonios
    const id = setInterval(
      () => this.actual.update((i) => (i + 1) % this.testimonios.length),
      4000,
    );
    this.destroyRef.onDestroy(() => clearInterval(id));
  }

  irA(indice: number): void {
    this.actual.set(indice);
  }
}
