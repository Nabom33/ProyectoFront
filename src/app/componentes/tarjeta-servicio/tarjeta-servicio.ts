import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Servicio } from '../../modelos/servicio';
import { Avisos } from '../../servicios/avisos';
import { Catalogo } from '../../servicios/catalogo';
import { Citas } from '../../servicios/citas';

@Component({
  selector: 'app-tarjeta-servicio',
  imports: [CurrencyPipe],
  templateUrl: './tarjeta-servicio.html',
  styleUrl: './tarjeta-servicio.css',
})
export class TarjetaServicio {
  servicio = input.required<Servicio>();

  private readonly catalogo = inject(Catalogo);
  private readonly citas = inject(Citas);
  private readonly avisos = inject(Avisos);

  esFavorito = computed(() => this.catalogo.favoritos().includes(this.servicio().id));
  agregado = computed(() => this.citas.estaSeleccionado(this.servicio().id));

  favorito(): void {
    this.catalogo.alternarFavorito(this.servicio().id);
  }

  alternar(): void {
    const quedoAgregado = this.citas.alternar(this.servicio());
    this.avisos.mostrar(
      quedoAgregado
        ? `💗 ${this.servicio().nombre} agregado a tu cita`
        : `Quitaste ${this.servicio().nombre}`,
    );
  }
}
