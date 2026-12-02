import { Injectable } from '@angular/core';
import { Client, Message } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Websocket {
  private stompClient: Client;
  public mensajesRecibidos$ = new Subject<string>();

  constructor() {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(environment.websocketURL),
      reconnectDelay: 5000,
      debug: () => {},
    });

    this.stompClient.onConnect = () => {
      console.log('Conectado al WebSocket de Mapache Glam');

      this.stompClient.subscribe('/topic/citas', (mensaje: Message) => {
        this.mensajesRecibidos$.next(mensaje.body);
      });
    };

    this.stompClient.onStompError = (frame) => {
      console.error('Error en STOMP:', frame.headers['message']);
    };
  }

  conectar(): void {
    if (!this.stompClient.active) {
      this.stompClient.activate();
    }
  }

  desconectar(): void {
    if (this.stompClient.active) {
      this.stompClient.deactivate();
    }
  }

  enviarMensaje(mensaje: string): void {
    if (this.stompClient.connected) {
      this.stompClient.publish({
        destination: '/app/notificacion',
        body: mensaje
      });
    }
  }
}