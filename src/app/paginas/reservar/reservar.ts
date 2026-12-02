import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Reveal } from '../../directivas/reveal';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';
import { Citas } from '../../servicios/citas';
import { Directorio } from '../../servicios/directorio';

@Component({
  selector: 'app-reservar',
  imports: [FormsModule, RouterLink, CurrencyPipe, Reveal],
  templateUrl: './reservar.html',
  styleUrl: './reservar.css',
})
export class Reservar {
  protected readonly citas = inject(Citas);
  protected readonly directorio = inject(Directorio);
  private readonly auth = inject(Autenticacion);
  private readonly avisos = inject(Avisos);

  // Si hay sesión de cliente, los datos ya vienen rellenos
  nombre = signal(
    `${this.auth.sesion()?.nombre ?? ''} ${this.auth.sesion()?.apellidos ?? ''}`.trim(),
  );
  telefono = signal(this.auth.sesion()?.telefono ?? '');
  fecha = signal('');
  hora = signal('');
  personalId = signal<number | null>(null);
  error = signal('');

  protected readonly misCitas = computed(() =>
    this.citas.deCliente(this.auth.sesion()?.email ?? ''),
  );

  protected readonly horas = [
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
  ];
  protected readonly hoy = new Date().toISOString().split('T')[0];

  confirmar(): void {
    if (this.citas.seleccion().length === 0) {
      this.error.set('Elige al menos un servicio 💗');
      return;
    }
    if (this.nombre().trim().length < 3) {
      this.error.set('Escribe tu nombre completo');
      return;
    }
    if (!/^\d{10}$/.test(this.telefono().trim())) {
      this.error.set('Tu teléfono debe tener 10 dígitos');
      return;
    }
    if (this.fecha() === '' || this.fecha() < this.hoy) {
      this.error.set('Elige una fecha válida');
      return;
    }
    if (this.hora() === '') {
      this.error.set('Elige una hora');
      return;
    }
    const personal = this.directorio.integrantes().find((p) => p.id === this.personalId());
    if (!personal) {
      this.error.set('Elige el personal que te atenderá');
      return;
    }

    this.citas
      .confirmar({
        nombre: this.nombre().trim(),
        telefono: this.telefono().trim(),
        correo: this.auth.sesion()?.email ?? '',
        fecha: this.fecha(),
        hora: this.hora(),
        personalId: personal.id,
      })
      .subscribe((fallo) => {
        if (fallo) {
          this.error.set(fallo);
          return;
        }

        this.avisos.mostrar('🎉 ¡Cita agendada! Te esperamos');
        this.fecha.set('');
        this.hora.set('');
        this.personalId.set(null);
        this.error.set('');
      });
  }
}
