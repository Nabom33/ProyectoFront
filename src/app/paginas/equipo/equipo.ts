import { Component, computed, inject, signal } from '@angular/core';
import { Reveal } from '../../directivas/reveal';
import { Cabina } from '../../modelos/equipo';
import { Directorio } from '../../servicios/directorio';

@Component({
  selector: 'app-equipo',
  imports: [Reveal],
  templateUrl: './equipo.html',
  styleUrl: './equipo.css',
})
export class Equipo {
  protected readonly directorio = inject(Directorio);

  /** 0 = todas las cabinas */
  protected readonly cabinaActiva = signal(0);

  protected readonly visibles = computed(() => {
    const id = this.cabinaActiva();
    return this.directorio.integrantes().filter((i) => id === 0 || i.cabinaId === id);
  });

  nombreCabina(id: number): string {
    return this.directorio.cabinaDe(id)?.nombre ?? '';
  }

  mapa(c: Cabina): string {
    return `https://www.google.com/maps?q=${c.latitud},${c.longitud}`;
  }
}
