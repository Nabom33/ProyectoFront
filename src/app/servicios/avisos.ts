import { Injectable, signal } from '@angular/core';

/** Mensajes flotantes (toast) que desaparecen solos. */
@Injectable({ providedIn: 'root' })
export class Avisos {
  readonly mensaje = signal('');
  private temporizador?: ReturnType<typeof setTimeout>;

  mostrar(texto: string): void {
    this.mensaje.set(texto);
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => this.mensaje.set(''), 2800);
  }
}
