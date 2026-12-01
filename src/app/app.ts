import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Barra } from './componentes/barra/barra';
import { Avisos } from './servicios/avisos';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Barra],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly avisos = inject(Avisos);
}
