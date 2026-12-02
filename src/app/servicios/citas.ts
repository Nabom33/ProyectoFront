import { Service, computed, signal } from '@angular/core';
import { Cita, EstadoCita } from '../modelos/cita';
import { Servicio } from '../modelos/servicio';

export interface DatosCita {
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string;
  hora: string;
  personal: string;
}

const hoy = new Date().toISOString().split('T')[0];

@Service()
export class Citas {
  private readonly _seleccion = signal<Servicio[]>([]);
  readonly seleccion = this._seleccion.asReadonly();

  readonly total = computed(() => this._seleccion().reduce((suma, s) => suma + s.precio, 0));
  readonly duracion = computed(() => this._seleccion().reduce((suma, s) => suma + s.duracion, 0));

  /** Todas las citas (el personal las ve todas; cada cliente solo las suyas). Citas de ejemplo para la demo. */
  readonly agendadas = signal<Cita[]>([
    { id: 1, nombre: 'Ana Pérez', telefono: '5511112222', correo: 'ana@demo.com', fecha: hoy, hora: '11:00', personal: 'Sofía Ramírez', servicios: ['Limpieza facial profunda'], total: 450, estado: 'Confirmada' },
    { id: 2, nombre: 'Lucía Gómez', telefono: '5533334444', correo: 'lucia@demo.com', fecha: hoy, hora: '16:00', personal: 'Camila Torres', servicios: ['Mascarilla de rosas', 'Masaje facial relajante'], total: 470, estado: 'Pendiente' },
  ]);

  deCliente(correo: string): Cita[] {
    return this.agendadas().filter((c) => c.correo.toLowerCase() === correo.toLowerCase());
  }

  estaSeleccionado(id: number): boolean {
    return this._seleccion().some((s) => s.id === id);
  }

  /** Agrega el servicio si no está, lo quita si ya estaba. Devuelve true si quedó agregado. */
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
    const lista = this.agendadas();
    const nueva: Cita = {
      id: lista.length === 0 ? 1 : Math.max(...lista.map((c) => c.id)) + 1,
      ...datos,
      servicios: this._seleccion().map((s) => s.nombre),
      total: this.total(),
      estado: 'Pendiente',
    };
    this.agendadas.update((l) => [...l, nueva]);
    this._seleccion.set([]);
  }

  cambiarEstado(id: number, estado: EstadoCita): void {
    this.agendadas.update((lista) => lista.map((c) => (c.id === id ? { ...c, estado } : c)));
  }

  cancelar(id: number): void {
    this.cambiarEstado(id, 'Cancelada');
  }
}
