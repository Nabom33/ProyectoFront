import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Credenciales, RegistroCliente, Rol, Sesion } from '../modelos/iniciarSesion';
import { environment } from '../../environments/environment';
import { Directorio } from './directorio';

const LLAVE = 'mg_sesion_api_v1';

interface ClienteApi {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono?: string;
  tipoPiel?: string;
}

interface PersonalApi {
  id: number;
  nombre: string;
  email: string;
  tipoUsuario?: string;
  cabina?: { id: number };
  cabinaId?: number;
}

export interface RegistroPersonal {
  nombre: string;
  email: string;
  password: string;
  especialidadFacial: string;
  experiencia: number;
}

@Injectable({
  providedIn: 'root',
})
export class Autenticacion {
  private readonly http = inject(HttpClient);
  private readonly directorio = inject(Directorio);
  private readonly apiClientes = `${environment.apiURL}/clientes`;
  private readonly apiCosmetologos = `${environment.apiURL}/cosmetologos`;

  private readonly _sesion = signal<Sesion | null>(this.leer());
  readonly sesion = this._sesion.asReadonly();

  readonly autenticado = computed(() => this._sesion() !== null);
  readonly esCliente = computed(() => this._sesion()?.rol === 'cliente');
  readonly esPersonal = computed(() => this._sesion()?.rol === 'personal');
  readonly esAdmin = computed(
    () =>
      this._sesion()?.rol === 'personal' &&
      ['ADMIN', 'ADMINISTRADOR'].includes(
        this._sesion()?.tipoUsuario?.trim().toUpperCase() ?? '',
      ),
  );

  iniciar(cred: Credenciales, rol: Rol): Observable<string | null> {
    const email = cred.email.trim().toLowerCase();
    const endpoint = rol === 'cliente' ? `${this.apiClientes}/login` : `${this.apiCosmetologos}/login`;

    if (rol === 'cliente') {
      return this.http.post<ClienteApi>(endpoint, { email, password: cred.password }).pipe(
        tap((cliente) => {
          this.directorio.sincronizarCliente({
            id: cliente.id,
            nombre: cliente.nombre,
            apellidos: cliente.apellidos,
            email: cliente.email,
            telefono: cliente.telefono ?? '',
            tipoPiel: cliente.tipoPiel ?? 'Normal',
          });
          this.abrir({
            id: cliente.id,
            nombre: cliente.nombre,
            apellidos: cliente.apellidos,
            email: cliente.email,
            telefono: cliente.telefono ?? '',
            rol,
          });
        }),
        map(() => null),
        catchError((err: unknown) => of(this.mensajeError(err, 'Correo o contraseña incorrectos'))),
      );
    }

    return this.http
      .post<PersonalApi>(endpoint, { email, password: cred.password }, { withCredentials: true })
      .pipe(
      tap((u) => {
        this.abrir({
          id: u.id,
          nombre: u.nombre,
          apellidos: '',
          email: u.email,
          telefono: '',
          rol,
          tipoUsuario: u.tipoUsuario ?? 'COSMETOLOGA',
          cabinaId: u.cabina?.id ?? u.cabinaId,
        });
      }),
      map(() => null),
      catchError((err: unknown) => of(this.mensajeError(err, 'Correo o contraseña incorrectos'))),
    );
  }

  registrar(datos: RegistroCliente): Observable<string | null> {
    const payload = {
      ...datos,
      email: datos.email.trim().toLowerCase()
    };

    return this.http.post<ClienteApi>(this.apiClientes, payload).pipe(
      tap((c) => {
        this.directorio.sincronizarCliente({
          id: c.id,
          nombre: c.nombre,
          apellidos: c.apellidos,
          email: c.email,
          telefono: c.telefono ?? '',
          tipoPiel: c.tipoPiel ?? 'Normal',
        });
        this.abrir({
          id: c.id,
          nombre: c.nombre,
          apellidos: c.apellidos,
          email: c.email,
          telefono: c.telefono,
          rol: 'cliente'
        });
      }),
      map(() => null),
      catchError((err: unknown) => of(this.mensajeError(err, 'No se pudo registrar la cuenta'))),
    );
  }

  registrarPersonal(datos: RegistroPersonal): Observable<string | null> {
    const payload = {
      ...datos,
      email: datos.email.trim().toLowerCase(),
      tipoUsuario: 'cosmetologa'
    };

    return this.http.post<PersonalApi>(this.apiCosmetologos, payload).pipe(
      tap((u) => {
        this.abrir({
          id: u.id,
          nombre: u.nombre,
          apellidos: '',
          email: u.email,
          rol: 'personal',
          tipoUsuario: u.tipoUsuario ?? 'COSMETOLOGA',
          cabinaId: u.cabina?.id ?? u.cabinaId,
        });
      }),
      map(() => null),
      catchError((err: unknown) =>
        of(this.mensajeError(err, 'No se pudo registrar al integrante del equipo')),
      ),
    );
  }

  cerrar(): void {
    if (this.esPersonal()) {
      this.http
        .post<void>(`${this.apiCosmetologos}/logout`, null, { withCredentials: true })
        .subscribe({
          error: (error: unknown) =>
            console.error('No se pudo cerrar la sesión del servidor.', error),
        });
    }
    this._sesion.set(null);
    try { localStorage.removeItem(LLAVE); } catch { /* sin storage */ }
  }

  rutaInicio(): string {
    return this.esPersonal() ? '/panel' : '/cuenta';
  }

  private abrir(sesion: Sesion): void {
    this._sesion.set(sesion);
    try { localStorage.setItem(LLAVE, JSON.stringify(sesion)); } catch { /* sin storage */ }
  }

  private leer(): Sesion | null {
    try {
      const texto = localStorage.getItem(LLAVE);
      return texto ? (JSON.parse(texto) as Sesion) : null;
    } catch {
      return null;
    }
  }

  private mensajeError(error: unknown, predeterminado: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No se pudo conectar con el servidor. Verifica que el backend esté iniciado.';
      }

      const cuerpo: unknown = error.error;
      if (
        typeof cuerpo === 'object' &&
        cuerpo !== null &&
        'mensaje' in cuerpo &&
        typeof cuerpo.mensaje === 'string'
      ) {
        return cuerpo.mensaje;
      }
    }

    return predeterminado;
  }
}