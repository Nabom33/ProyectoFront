import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Cita, EstadoCita } from '../modelos/cita';
import { Servicio } from '../modelos/servicio';
import { Websocket } from './websocket';
import { environment } from '../../environments/environment';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';

export interface DatosCita {
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string;
  hora: string;
}

@Injectable({
  providedIn: 'root'
})
export class Citas {
  private http = inject(HttpClient);
  private wsService = inject(Websocket);
  private readonly apiUrl = `${environment.apiURL}/citas`;

  private readonly _seleccion = signal<Servicio[]>([]);
  readonly seleccion = this._seleccion.asReadonly();

  readonly total = computed(() => this._seleccion().reduce((suma, s) => suma + s.precio, 0));
  readonly duracion = computed(() => this._seleccion().reduce((suma, s) => suma + s.duracion, 0));

  readonly agendadas = signal<Cita[]>([]);
  readonly error = signal<string | null>(null);

  constructor() {
    this.cargarCitas();
    this.wsService.conectar();

    this.wsService.mensajesRecibidos$.subscribe(() => {
      this.cargarCitas();
    });
  }

  cargarCitas(): void {
    this.http.get<Cita[]>(this.apiUrl).subscribe({
      next: (citas) => {
        this.agendadas.set(citas);
        this.error.set(null);
      },
      error: (err: unknown) => {
        console.error('Error al cargar citas desde Spring Boot:', err);
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las citas.'));
      },
    });
  }

  deCliente(correo: string): Cita[] {
    return this.agendadas().filter((c) => c.correo.toLowerCase() === correo.toLowerCase());
  }

  estaSeleccionado(id: number): boolean {
    return this._seleccion().some((s) => s.id === id);
  }

  alternar(servicio: Servicio): boolean {
    if (this.estaSeleccionado(servicio.id)) {
      this._seleccion.update((lista) => lista.filter((s) => s.id !== servicio.id));
      return false;
    }
    this._seleccion.update((lista) => [...lista, servicio]);
    return true;
  }

  quitar(id: number): void {
    this._seleccion.update((lista) => lista.filter((s) => s.id !== id));
  }

  confirmar(datos: DatosCita): Observable<string | null> {
    const payload = {
      ...datos,
      servicios: this._seleccion().map((s) => s.nombre),
      total: this.total(),
    };

    return this.http.post<Cita>(this.apiUrl, payload).pipe(
      tap((nuevaCita) => {
        this.agendadas.update((lista) => [...lista, nuevaCita]);
        this._seleccion.set([]);
        this.error.set(null);
      }),
      map(() => null),
      catchError((err: unknown) => {
        console.error('Error al guardar la cita en MySQL:', err);
        return of(this.mensajeError(err, 'No se pudo guardar la cita.'));
      }),
    );
  }

  cambiarEstado(id: number, estado: EstadoCita): Observable<string | null> {
    return this.http.put<Cita>(`${this.apiUrl}/${id}/estado`, { estado }).pipe(
      tap(() => {
        this.agendadas.update((lista) => lista.map((c) => (c.id === id ? { ...c, estado } : c)));
        this.error.set(null);
      }),
      map(() => null),
      catchError((err: unknown) => {
        console.error('Error al actualizar estado:', err);
        return of(this.mensajeError(err, 'No se pudo actualizar la cita.'));
      }),
    );
  }

  cancelar(id: number): Observable<string | null> {
    return this.cambiarEstado(id, 'Cancelada');
  }

  private mensajeError(error: unknown, predeterminado: string): string {
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica que el backend esté iniciado.';
    }

    if (typeof error === 'object' && error !== null && 'error' in error) {
      const cuerpo = error.error;
      if (typeof cuerpo === 'object' && cuerpo !== null && 'mensaje' in cuerpo
          && typeof cuerpo.mensaje === 'string') {
        return cuerpo.mensaje;
      }
    }

    return error instanceof Error && error.message ? error.message : predeterminado;
  }
}