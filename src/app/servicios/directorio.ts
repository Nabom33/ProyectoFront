import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Cabina, Cliente, Integrante, NotaPiel } from '../modelos/equipo';
import { environment } from '../../environments/environment';

interface CabinaApi {
  id: number;
  nombre: string;
  direccion: string;
  telefono?: string;
  latitud?: number;
  longitud?: number;
}

interface PersonalApi {
  id: number;
  nombre: string;
  email: string;
  tipoUsuario: string;
  experiencia: number;
  especialidadFacial: string;
  cabina?: { id: number };
}

interface ClienteApi extends Omit<Cliente, 'password'> {}

@Injectable({ providedIn: 'root' })
export class Directorio {
  private readonly http = inject(HttpClient);
  private readonly apiClientes = `${environment.apiURL}/clientes`;
  private readonly apiCosmetologos = `${environment.apiURL}/cosmetologos`;
  private readonly apiCabinas = `${environment.apiURL}/cabinas`;

  readonly cabinas = signal<Cabina[]>([]);
  readonly integrantes = signal<Integrante[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  readonly cargandoIntegrantes = signal(true);
  readonly errorIntegrantes = signal<string | null>(null);

  readonly notas = signal<NotaPiel[]>([
    { clienteId: 1, cosmetologoId: 2, notas: 'Zona T grasa, mejillas normales. Responde bien a la arcilla rosa.' },
  ]);

  constructor() {
    this.cargarCabinas();
    this.cargarIntegrantes();
    this.cargarClientes();
  }

  private cargarCabinas(): void {
    this.http.get<CabinaApi[]>(this.apiCabinas).subscribe({
      next: (cabinas) => this.cabinas.set(cabinas.map((cabina) => ({
        id: cabina.id,
        nombre: cabina.nombre,
        direccion: cabina.direccion,
        telefono: cabina.telefono ?? '',
        latitud: cabina.latitud ?? 0,
        longitud: cabina.longitud ?? 0,
      }))),
      error: (error: unknown) => console.error('Error al cargar cabinas:', error),
    });
  }

  private cargarIntegrantes(): void {
    this.http.get<PersonalApi[]>(this.apiCosmetologos).subscribe({
      next: (personal) => {
        this.integrantes.set(personal.map((persona) => ({
          id: persona.id,
          nombre: persona.nombre,
          apellidos: '',
          email: persona.email,
          tipoUsuario: persona.tipoUsuario,
          cabinaId: persona.cabina?.id ?? 0,
          especialidad: persona.especialidadFacial,
          bio: `${persona.experiencia} años de experiencia`,
          emoji: persona.tipoUsuario === 'ADMIN' ? '👑' : '🌸',
        })));
        this.errorIntegrantes.set(
          personal.length === 0 ? 'Aún no hay personal registrado en el backend.' : null,
        );
        this.cargandoIntegrantes.set(false);
      },
      error: (error: unknown) => {
        console.error('Error al cargar cosmetólogas:', error);
        this.integrantes.set([]);
        this.errorIntegrantes.set(this.mensajeError(error, 'No se pudo cargar el personal.'));
        this.cargandoIntegrantes.set(false);
      },
    });
  }

  private cargarClientes(): void {
    this.http.get<ClienteApi[]>(this.apiClientes).subscribe({
      next: (clientes) => this.clientes.set(clientes.map((cliente) => ({
        ...cliente,
        telefono: cliente.telefono ?? '',
        tipoPiel: cliente.tipoPiel ?? 'Normal',
        password: '',
      }))),
      error: (error: unknown) => console.error('Error al cargar clientes:', error),
    });
  }

  cabinaDe(id: number | undefined): Cabina | undefined {
    return this.cabinas().find((c) => c.id === id);
  }

  sincronizarCliente(cliente: Omit<Cliente, 'password'>): void {
    const actualizado: Cliente = { ...cliente, password: '' };
    this.clientes.update((lista) => {
      const existe = lista.some((actual) => actual.id === actualizado.id);
      return existe
        ? lista.map((actual) => (actual.id === actualizado.id ? actualizado : actual))
        : [...lista, actualizado];
    });
  }

  agregarCliente(datos: Omit<Cliente, 'id'>): Cliente {
    const lista = this.clientes();
    const nuevo: Cliente = { id: lista.length === 0 ? 1 : Math.max(...lista.map((c) => c.id)) + 1, ...datos };
    this.clientes.update((l) => [...l, nuevo]);
    return nuevo;
  }

  actualizarTipoPiel(id: number, tipoPiel: string): Observable<string | null> {
    return this.http.put<{ tipoPiel: string }>(`${this.apiClientes}/${id}/tipo-piel`, { tipoPiel }).pipe(
      tap(() => {
        this.clientes.update((lista) => lista.map((c) => (c.id === id ? { ...c, tipoPiel } : c)));
      }),
      map(() => null),
      catchError((error: unknown) =>
        of(
          error instanceof HttpErrorResponse && error.status === 0
            ? 'No se pudo conectar con el servidor.'
            : 'No se pudo actualizar el tipo de piel.',
        ),
      ),
    );
  }

  private mensajeError(error: unknown, predeterminado: string): string {
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'No se pudo conectar con el backend. Verifica que esté iniciado.';
    }

    if (error instanceof HttpErrorResponse && typeof error.error?.mensaje === 'string') {
      return error.error.mensaje;
    }

    return predeterminado;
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
