export type Categoria = 'Limpiezas' | 'Mascarillas' | 'Tratamientos' | 'Extras';

export interface Servicio {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  precio: number;   
  duracion: number; 
  icono: string;
}
