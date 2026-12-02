import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface EventoTiempoReal {
  tipo: string;
  payload?: unknown;
  fecha?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TiempoRealService implements OnDestroy {
  private socket: WebSocket | null = null;
  private mensajes$ = new Subject<EventoTiempoReal>();
  private estadoConexion$ = new Subject<'conectado' | 'reconectando' | 'desconectado' | 'error'>();

  private urlActual = '';
  private intentoReconexion = 0;
  private timerReconexion: ReturnType<typeof setTimeout> | null = null;
  private cierreManual = false;

  readonly eventos$: Observable<EventoTiempoReal> = this.mensajes$.asObservable();
  readonly estado$: Observable<'conectado' | 'reconectando' | 'desconectado' | 'error'> =
    this.estadoConexion$.asObservable();

  conectar(urlWss: string): void {
    this.urlActual = urlWss;
    this.cierreManual = false;
    this.limpiarTimer();

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.socket = new WebSocket(urlWss);

    this.socket.onopen = () => {
      this.intentoReconexion = 0;
      this.estadoConexion$.next('conectado');
    };

    this.socket.onmessage = (evento: MessageEvent) => {
      try {
        const data = JSON.parse(evento.data) as EventoTiempoReal;
        this.mensajes$.next(data);
      } catch {
        this.mensajes$.next({
          tipo: 'mensaje_texto',
          payload: evento.data,
        });
      }
    };

    this.socket.onerror = () => {
      this.estadoConexion$.next('error');
    };

    this.socket.onclose = () => {
      this.socket = null;
      if (this.cierreManual) {
        this.estadoConexion$.next('desconectado');
        return;
      }
      this.programarReconexion();
    };
  }

  enviar(evento: EventoTiempoReal): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.socket.send(JSON.stringify(evento));
    return true;
  }

  desconectar(): void {
    this.cierreManual = true;
    this.limpiarTimer();
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.estadoConexion$.next('desconectado');
  }

  private programarReconexion(): void {
    this.intentoReconexion += 1;
    this.estadoConexion$.next('reconectando');
    const esperaMs = Math.min(10000, this.intentoReconexion * 2000);

    this.timerReconexion = setTimeout(() => {
      if (!this.cierreManual && this.urlActual) {
        this.conectar(this.urlActual);
      }
    }, esperaMs);
  }

  private limpiarTimer(): void {
    if (this.timerReconexion) {
      clearTimeout(this.timerReconexion);
      this.timerReconexion = null;
    }
  }

  ngOnDestroy(): void {
    this.desconectar();
    this.mensajes$.complete();
    this.estadoConexion$.complete();
  }
}