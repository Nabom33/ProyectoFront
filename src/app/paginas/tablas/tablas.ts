import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Categoria, Servicio } from '../../modelos/servicio';
import { Catalogo } from '../../servicios/catalogo';

@Component({
  selector: 'app-tablas',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './tablas.html',
  styleUrl: './tablas.css',
})
export class Tablas {
  private readonly catalogo = inject(Catalogo);

  servicios = this.catalogo.servicios.asReadonly();
  cargando = this.catalogo.cargando;
  errorCarga = this.catalogo.errorCarga;
  categorias = this.catalogo.categorias.filter((c) => c !== 'Todos');

  total = computed(() => this.servicios().length);
  precioPromedio = computed(() => {
    const lista = this.servicios();
    if (lista.length === 0) {
      return 0;
    }
    return Math.round(lista.reduce((suma, s) => suma + s.precio, 0) / lista.length);
  });

  nombre = signal('');
  descripcion = signal('');
  categoria = signal('Limpiezas');
  precio = signal<number | null>(null);
  duracion = signal<number | null>(null);
  icono = signal('✨');

  idSeleccionado = signal<number | null>(null);

  mensaje = signal('');
  hayError = signal(false);
  guardando = signal(false);

  async guardar(): Promise<void> {
    const precio = this.precio();
    const duracion = this.duracion();

    if (this.nombre().trim() === '') {
      this.avisar('Escribe el nombre del servicio.', true);
      return;
    }
    if (this.descripcion().trim() === '') {
      this.avisar('Escribe una descripción.', true);
      return;
    }
    if (precio === null || precio <= 0) {
      this.avisar('El precio debe ser mayor a 0.', true);
      return;
    }
    if (duracion === null || duracion < 5) {
      this.avisar('La duración debe ser de al menos 5 minutos.', true);
      return;
    }

    const datos = {
      nombre: this.nombre().trim(),
      descripcion: this.descripcion().trim(),
      categoria: this.categoria() as Categoria,
      precio,
      duracion,
      icono: this.icono().trim() || '✨',
    };

    this.guardando.set(true);
    try {
      const id = this.idSeleccionado();
      if (id === null) {
        await this.catalogo.crear(datos);
        this.avisar('Servicio agregado.');
      } else {
        await this.catalogo.actualizar({ id, ...datos });
        this.avisar('Servicio actualizado.');
      }
      this.limpiar();
    } catch (error: unknown) {
      this.avisar(
        this.mensajeError(error, 'No se pudo guardar. Revisa la conexión con el servidor.'),
        true,
      );
    } finally {
      this.guardando.set(false);
    }
  }

  editar(servicio: Servicio): void {
    this.idSeleccionado.set(servicio.id);
    this.nombre.set(servicio.nombre);
    this.descripcion.set(servicio.descripcion);
    this.categoria.set(servicio.categoria);
    this.precio.set(servicio.precio);
    this.duracion.set(servicio.duracion);
    this.icono.set(servicio.icono);
    this.mensaje.set('');
  }

  cancelar(): void {
    this.limpiar();
    this.mensaje.set('');
  }

  async eliminar(servicio: Servicio): Promise<void> {
    if (!confirm(`¿Eliminar "${servicio.nombre}"?`)) {
      return;
    }
    try {
      await this.catalogo.eliminar(servicio.id);
      if (this.idSeleccionado() === servicio.id) {
        this.limpiar();
      }
      this.avisar('Servicio eliminado.');
    } catch (error: unknown) {
      this.avisar(this.mensajeError(error, 'No se pudo eliminar. Intenta de nuevo.'), true);
    }
  }

  private avisar(texto: string, error = false): void {
    this.mensaje.set(texto);
    this.hayError.set(error);
  }

  private limpiar(): void {
    this.idSeleccionado.set(null);
    this.nombre.set('');
    this.descripcion.set('');
    this.categoria.set('Limpiezas');
    this.precio.set(null);
    this.duracion.set(null);
    this.icono.set('✨');
  }

  private mensajeError(error: unknown, alternativo: string): string {
    if (
      error instanceof HttpErrorResponse &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'mensaje' in error.error &&
      typeof error.error.mensaje === 'string'
    ) {
      return error.error.mensaje;
    }
    return alternativo;
  }
}
