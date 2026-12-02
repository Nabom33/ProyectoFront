import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Servicio } from '../modelos/servicio';
import { API_URL, USAR_API } from './api';

@Injectable({ providedIn: 'root' })
export class Catalogo {
  private readonly http = inject(HttpClient);

  readonly cargando = signal(false);
  readonly errorCarga = signal('');

  constructor() {
    if (USAR_API) this.cargar();
  }

  readonly servicios = signal<Servicio[]>([
    { id: 1, nombre: 'Limpieza facial profunda', descripcion: 'Extracción, vapor y exfoliación suave para una piel fresca y renovada.', categoria: 'Limpiezas', precio: 450, duracion: 60, icono: '🧼' },
    { id: 2, nombre: 'Limpieza hidratante', descripcion: 'Ideal para piel seca o sensible: limpia sin resecar.', categoria: 'Limpiezas', precio: 380, duracion: 50, icono: '💧' },
    { id: 3, nombre: 'Mascarilla de rosas', descripcion: 'Calma, hidrata y deja un brillo natural y suave.', categoria: 'Mascarillas', precio: 220, duracion: 30, icono: '🌸' },
    { id: 4, nombre: 'Mascarilla de arcilla rosa', descripcion: 'Controla el exceso de grasa y purifica los poros.', categoria: 'Mascarillas', precio: 240, duracion: 30, icono: '🧖‍♀️' },
    { id: 5, nombre: 'Mascarilla de colágeno', descripcion: 'Efecto firmeza y luminosidad para tu rostro.', categoria: 'Mascarillas', precio: 300, duracion: 35, icono: '✨' },
    { id: 6, nombre: 'Tratamiento antiacné', descripcion: 'Protocolo calmante para reducir brotes e inflamación.', categoria: 'Tratamientos', precio: 550, duracion: 70, icono: '🌿' },
    { id: 7, nombre: 'Tratamiento antimanchas', descripcion: 'Aclara y unifica el tono con activos despigmentantes.', categoria: 'Tratamientos', precio: 600, duracion: 75, icono: '🍋' },
    { id: 8, nombre: 'Hidratación con vitamina C', descripcion: 'Antioxidante que devuelve energía a tu piel.', categoria: 'Tratamientos', precio: 520, duracion: 60, icono: '🍊' },
    { id: 9, nombre: 'Masaje facial relajante', descripcion: 'Técnicas de drenaje y relajación con rodillo de cuarzo.', categoria: 'Extras', precio: 250, duracion: 30, icono: '💆‍♀️' },
    { id: 10, nombre: 'Diseño y laminado de cejas', descripcion: 'Cejas definidas y esponjosas por semanas.', categoria: 'Extras', precio: 350, duracion: 45, icono: '🪄' },
  ]);

  readonly categorias = ['Todos', 'Limpiezas', 'Mascarillas', 'Tratamientos', 'Extras'];

  // Estado de los filtros (se comparte entre páginas)
  readonly categoriaActiva = signal('Todos');
  readonly busqueda = signal('');
  readonly favoritos = signal<number[]>([]);

  readonly filtrados = computed(() => {
    const categoria = this.categoriaActiva();
    const texto = this.busqueda().trim().toLowerCase();
    return this.servicios().filter(
      (s) =>
        (categoria === 'Todos' || s.categoria === categoria) &&
        (texto === '' || `${s.nombre} ${s.descripcion}`.toLowerCase().includes(texto)),
    );
  });

  alternarFavorito(id: number): void {
    this.favoritos.update((lista) =>
      lista.includes(id) ? lista.filter((f) => f !== id) : [...lista, id],
    );
  }

  // ===== CRUD (base de datos) =====

  /** GET /servicios → llena la lista con lo que hay en la base de datos. */
  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.errorCarga.set('');
    try {
      const lista = await firstValueFrom(this.http.get<Servicio[]>(`${API_URL}/servicios`));
      this.servicios.set(lista);
    } catch {
      this.errorCarga.set('No se pudo conectar con el servidor. Se muestran datos de ejemplo.');
    } finally {
      this.cargando.set(false);
    }
  }

  /** POST /servicios */
  async crear(datos: Omit<Servicio, 'id'>): Promise<void> {
    if (USAR_API) {
      const nuevo = await firstValueFrom(this.http.post<Servicio>(`${API_URL}/servicios`, datos));
      this.servicios.update((lista) => [...lista, nuevo]);
      return;
    }
    const lista = this.servicios();
    const id = lista.length === 0 ? 1 : Math.max(...lista.map((s) => s.id)) + 1;
    this.servicios.update((l) => [...l, { id, ...datos }]);
  }

  /** PUT /servicios/{id} */
  async actualizar(servicio: Servicio): Promise<void> {
    const guardado = USAR_API
      ? await firstValueFrom(this.http.put<Servicio>(`${API_URL}/servicios/${servicio.id}`, servicio))
      : servicio;
    this.servicios.update((lista) => lista.map((s) => (s.id === guardado.id ? guardado : s)));
  }

  /** DELETE /servicios/{id} */
  async eliminar(id: number): Promise<void> {
    if (USAR_API) {
      await firstValueFrom(this.http.delete<void>(`${API_URL}/servicios/${id}`));
    }
    this.servicios.update((lista) => lista.filter((s) => s.id !== id));
  }
}
