export type EstadoCita = 'Pendiente' | 'Confirmada' | 'Completada' | 'Cancelada';

export interface Cita {
  id: number;
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string;
  hora: string;
  servicios: string[];
  total: number;
  estado: EstadoCita;
}
