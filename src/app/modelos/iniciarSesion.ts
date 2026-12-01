export type Rol = 'cliente' | 'personal';

export interface Credenciales {
  email: string;
  password: string;
}

export interface RegistroCliente {
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  password: string;
  tipoPiel: string;
}

export interface Sesion {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono?: string;
  rol: Rol;
  tipoUsuario?: string; 
  cabinaId?: number;    
}
