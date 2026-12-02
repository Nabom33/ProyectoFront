import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { Barra } from './componentes/barra/barra';
import { Avisos } from './servicios/avisos';
import { Websocket } from './servicios/websocket';
import { Subscription } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient()
  ]
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Barra],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  protected readonly avisos = inject(Avisos);
  private wsService = inject(Websocket);
  private wsSub!: Subscription;

  ngOnInit(): void {
    this.wsService.conectar();

    this.wsSub = this.wsService.mensajesRecibidos$.subscribe((data) => {
      console.log('Notificación en vivo recibida:', data);
      // Muestra la notificación en el toast de la pantalla
      this.avisos.mostrar(data);
    });
  }

  ngOnDestroy(): void {
    this.wsSub?.unsubscribe();
    this.wsService.desconectar();
  }
}