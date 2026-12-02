export interface Cabina {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string;
  latitud: number;
  longitud: number;
}

export interface Integrante {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  tipoUsuario: string;
  cabinaId: number;
  especialidad: string;
  bio: string;
  emoji: string;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  password?: string;
  tipoPiel: string;
}

export interface NotaPiel {
  clienteId: number;
  cosmetologoId: number;
  notas: string;
}
