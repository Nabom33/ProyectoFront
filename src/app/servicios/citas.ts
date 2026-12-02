import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Cita, EstadoCita } from '../modelos/cita';
import { Servicio } from '../modelos/servicio';
import { Websocket } from './websocket';
import { environment } from '../../environments/environment';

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

  constructor() {
    this.cargarCitas();

    // Cada vez que Spring Boot notifique un cambio en /topic/citas, recarga la tabla en vivo
    this.wsService.mensajesRecibidos$.subscribe(() => {
      this.cargarCitas();
    });
  }

  cargarCitas(): void {
    this.http.get<Cita[]>(this.apiUrl).subscribe({
      next: (citas) => this.agendadas.set(citas),
      error: (err) => console.error('Error al cargar citas desde Spring Boot:', err)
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

  confirmar(datos: DatosCita): void {
    const payload = {
      ...datos,
      servicios: this._seleccion().map((s) => s.nombre),
      total: this.total(),
      estado: 'Pendiente',
    };

    this.http.post<Cita>(this.apiUrl, payload).subscribe({
      next: (nuevaCita) => {
        this.agendadas.update((lista) => [...lista, nuevaCita]);
        this._seleccion.set([]);
      },
      error: (err) => console.error('Error al guardar la cita en MySQL:', err)
    });
  }

  cambiarEstado(id: number, estado: EstadoCita): void {
    this.http.put<Cita>(`${this.apiUrl}/${id}/estado`, { estado }).subscribe({
      next: () => {
        this.agendadas.update((lista) => lista.map((c) => (c.id === id ? { ...c, estado } : c)));
      },
      error: (err) => console.error('Error al actualizar estado:', err)
    });
  }

  cancelar(id: number): void {
    this.cambiarEstado(id, 'Cancelada');
  }
}