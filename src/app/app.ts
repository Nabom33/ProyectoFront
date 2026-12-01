import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Websocket } from './services/websocket'; // Usa exactamente el nombre de clase que ya tienes importado arriba
import { Subscription } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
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