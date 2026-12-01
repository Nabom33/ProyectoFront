import { Service, signal } from '@angular/core';
import { Cabina, Cliente, Integrante, NotaPiel } from '../modelos/equipo';

/**
 * Datos de EJEMPLO que representan las tablas cabinas, clientes, personal y cliente_cosmetologo.
 * Cuando exista la API, cada signal se llena con HttpClient en lugar de estos arreglos.
 */
@Service()
export class Directorio {
  readonly cabinas = signal<Cabina[]>([
    { id: 1, nombre: 'Mapache Glam Centro', direccion: 'Av. Principal 123, Centro', telefono: '5512345678', latitud: 19.4326, longitud: -99.1332 },
    { id: 2, nombre: 'Mapache Glam Norte', direccion: 'Calle Jazmín 45, Col. Norte', telefono: '5587654321', latitud: 19.4500, longitud: -99.1400 },
  ]);

  readonly integrantes = signal<Integrante[]>([
    { id: 1, nombre: 'Valeria', apellidos: 'Núñez', email: 'valeria@mapacheglam.com', tipoUsuario: 'ADMIN', cabinaId: 1, especialidad: 'Dirección y asesoría de skincare', bio: 'Fundadora de Mapache Glam. Le apasiona que cada persona conozca su piel.', emoji: '👑' },
    { id: 2, nombre: 'Sofía', apellidos: 'Ramírez', email: 'sofia@mapacheglam.com', tipoUsuario: 'COSMETOLOGA', cabinaId: 1, especialidad: 'Limpiezas faciales profundas', bio: 'Manos suaves y mucha paciencia. Experta en piel sensible.', emoji: '🌸' },
    { id: 3, nombre: 'Camila', apellidos: 'Torres', email: 'camila@mapacheglam.com', tipoUsuario: 'COSMETOLOGA', cabinaId: 2, especialidad: 'Tratamientos antiacné y antimanchas', bio: 'Si hay un brote que resolver, ella tiene el protocolo.', emoji: '🧴' },
    { id: 4, nombre: 'Regina', apellidos: 'Díaz', email: 'regina@mapacheglam.com', tipoUsuario: 'COSMETOLOGA', cabinaId: 2, especialidad: 'Mascarillas y masaje facial', bio: 'Convierte cada cita en un momento de spa.', emoji: '💆‍♀️' },
  ]);

  readonly clientes = signal<Cliente[]>([
    { id: 1, nombre: 'Ana', apellidos: 'Pérez', email: 'ana@demo.com', telefono: '5511112222', password: 'demo1234', tipoPiel: 'Mixta' },
    { id: 2, nombre: 'Lucía', apellidos: 'Gómez', email: 'lucia@demo.com', telefono: '5533334444', password: 'demo1234', tipoPiel: 'Sensible' },
  ]);

  readonly notas = signal<NotaPiel[]>([
    { clienteId: 1, cosmetologoId: 2, notas: 'Zona T grasa, mejillas normales. Responde bien a la arcilla rosa.' },
  ]);

  cabinaDe(id: number | undefined): Cabina | undefined {
    return this.cabinas().find((c) => c.id === id);
  }

  agregarCliente(datos: Omit<Cliente, 'id'>): Cliente {
    const lista = this.clientes();
    const nuevo: Cliente = { id: lista.length === 0 ? 1 : Math.max(...lista.map((c) => c.id)) + 1, ...datos };
    this.clientes.update((l) => [...l, nuevo]);
    return nuevo;
  }

  actualizarTipoPiel(id: number, tipoPiel: string): void {
    this.clientes.update((lista) => lista.map((c) => (c.id === id ? { ...c, tipoPiel } : c)));
  }

  notaDe(clienteId: number): string {
    return this.notas().find((n) => n.clienteId === clienteId)?.notas ?? '';
  }

  guardarNota(clienteId: number, cosmetologoId: number, texto: string): void {
    const existe = this.notas().some((n) => n.clienteId === clienteId);
    this.notas.update((lista) =>
      existe
        ? lista.map((n) => (n.clienteId === clienteId ? { ...n, cosmetologoId, notas: texto } : n))
        : [...lista, { clienteId, cosmetologoId, notas: texto }],
    );
  }
}
