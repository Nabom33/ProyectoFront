import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TarjetaServicio } from '../../componentes/tarjeta-servicio/tarjeta-servicio';
import { Tablas } from '../tablas/tablas';
import { Autenticacion } from '../../servicios/autenticacion';
import { Catalogo } from '../../servicios/catalogo';

@Component({
  selector: 'app-servicios',
  imports: [FormsModule, TarjetaServicio, Tablas],
  templateUrl: './servicios.html',
  styleUrl: './servicios.css',
})
export class Servicios {
  protected readonly catalogo = inject(Catalogo);
  protected readonly auth = inject(Autenticacion);
}
