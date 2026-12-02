<<<<<<< HEAD
import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Websocket } from './services/websocket'; // Usa exactamente el nombre de clase que ya tienes importado arriba
import { Subscription } from 'rxjs';

@Component({
  imports: [],
=======
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Barra } from './componentes/barra/barra';
import { Avisos } from './servicios/avisos';

@Component({
>>>>>>> origin/main
  selector: 'app-root',
  imports: [RouterOutlet, Barra],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
<<<<<<< HEAD
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('ProyectoFront');
  private wsSub!: Subscription;

  constructor(private wsService: Websocket) {}

  ngOnInit(): void {
    this.wsService.conectar();

    this.wsSub = this.wsService.mensajesRecibidos$.subscribe((data) => {
      console.log('Notificación en vivo recibida:', data);
    });
  }

  ngOnDestroy(): void {
    this.wsSub?.unsubscribe();
    this.wsService.desconectar();
  }
}
=======
export class App {
  protected readonly avisos = inject(Avisos);
}
>>>>>>> origin/main
