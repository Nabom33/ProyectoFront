import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Categoria, Servicio } from '../modelos/servicio';
import { environment } from '../../environments/environment';

interface FacialApi {
  id: number;
  nombreFacial: string;
  descripcion: string;
  categoria: string;
  precio: number;
  duracionMinutos: number;
  icono: string;
}

type FacialPayload = Omit<FacialApi, 'id'> & { activo: true };

const CATEGORIAS: Categoria[] = ['Limpiezas', 'Mascarillas', 'Tratamientos', 'Extras'];

@Injectable({ providedIn: 'root' })
export class Catalogo {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiURL}/faciales`;

  readonly cargando = signal(false);
  readonly errorCarga = signal('');
  readonly servicios = signal<Servicio[]>([]);
  readonly categorias = ['Todos', ...CATEGORIAS];
  readonly categoriaActiva = signal('Todos');
  readonly busqueda = signal('');
  readonly favoritos = signal<number[]>([]);

  readonly filtrados = computed(() => {
    const categoria = this.categoriaActiva();
    const texto = this.busqueda().trim().toLowerCase();
    return this.servicios().filter(
      (servicio) =>
        (categoria === 'Todos' || servicio.categoria === categoria) &&
        (texto === '' ||
          `${servicio.nombre} ${servicio.descripcion}`.toLowerCase().includes(texto)),
    );
  });

  constructor() {
    void this.cargar();
  }

  alternarFavorito(id: number): void {
    this.favoritos.update((lista) =>
      lista.includes(id) ? lista.filter((favorito) => favorito !== id) : [...lista, id],
    );
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.errorCarga.set('');
    try {
      const lista = await firstValueFrom(this.http.get<FacialApi[]>(this.apiUrl));
      this.servicios.set(lista.map((facial) => this.desdeApi(facial)));
    } catch (error: unknown) {
      this.errorCarga.set(this.mensajeError(error, 'No se pudo cargar el catálogo de servicios.'));
    } finally {
      this.cargando.set(false);
    }
  }

  async crear(datos: Omit<Servicio, 'id'>): Promise<void> {
    const guardado = await firstValueFrom(
      this.http.post<FacialApi>(this.apiUrl, this.aPayload(datos), { withCredentials: true }),
    );
    this.servicios.update((lista) => [...lista, this.desdeApi(guardado)]);
    this.errorCarga.set('');
  }

  async actualizar(servicio: Servicio): Promise<void> {
    const guardado = await firstValueFrom(
      this.http.put<FacialApi>(
        `${this.apiUrl}/${servicio.id}`,
        this.aPayload(servicio),
        { withCredentials: true },
      ),
    );
    this.servicios.update((lista) =>
      lista.map((actual) =>
        actual.id === servicio.id ? this.desdeApi(guardado) : actual,
      ),
    );
    this.errorCarga.set('');
  }

  async eliminar(id: number): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true }),
    );
    this.servicios.update((lista) => lista.filter((servicio) => servicio.id !== id));
    this.favoritos.update((lista) => lista.filter((favorito) => favorito !== id));
    this.errorCarga.set('');
  }

  private desdeApi(facial: FacialApi): Servicio {
    const categoria = CATEGORIAS.find((item) => item === facial.categoria) ?? 'Tratamientos';
    return {
      id: facial.id,
      nombre: facial.nombreFacial,
      descripcion: facial.descripcion ?? '',
      categoria,
      precio: Number(facial.precio),
      duracion: facial.duracionMinutos,
      icono: facial.icono || '✨',
    };
  }

  private aPayload(servicio: Omit<Servicio, 'id'>): FacialPayload {
    return {
      nombreFacial: servicio.nombre.trim(),
      descripcion: servicio.descripcion.trim(),
      categoria: servicio.categoria,
      precio: servicio.precio,
      duracionMinutos: servicio.duracion,
      icono: servicio.icono,
      activo: true,
    };
  }

  private mensajeError(error: unknown, predeterminado: string): string {
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'No se pudo conectar con el backend. Verifica que esté iniciado.';
    }
    if (
      error instanceof HttpErrorResponse &&
      typeof error.error?.message === 'string'
    ) {
      return error.error.message;
    }
    return predeterminado;
  }
}
