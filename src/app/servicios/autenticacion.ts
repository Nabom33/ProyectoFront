import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Credenciales, RegistroCliente, Rol, Sesion } from '../modelos/iniciarSesion';
import { environment } from '../../environments/environment';

const LLAVE = 'mg_sesion';

export interface RegistroPersonal {
  nombre: string;
  email: string;
  password: string;
  especialidadFacial: string;
  experiencia: number;
}

@Injectable({
  providedIn: 'root'
})
export class Autenticacion {
  private readonly http = inject(HttpClient);
  private readonly apiClientes = `${environment.apiURL}/clientes`;
  private readonly apiCosmetologos = `${environment.apiURL}/cosmetologos`;

  private readonly _sesion = signal<Sesion | null>(this.leer());
  readonly sesion = this._sesion.asReadonly();

  readonly autenticado = computed(() => this._sesion() !== null);
  readonly esCliente = computed(() => this._sesion()?.rol === 'cliente');
  readonly esPersonal = computed(() => this._sesion()?.rol === 'personal');

  iniciar(cred: Credenciales, rol: Rol): Observable<string | null> {
    const email = cred.email.trim().toLowerCase();
    const endpoint = rol === 'cliente' ? `${this.apiClientes}/login` : `${this.apiCosmetologos}/login`;

    return this.http.post<any>(endpoint, { email, password: cred.password }).pipe(
      tap((u) => {
        this.abrir({
          id: u.id,
          nombre: u.nombre,
          apellidos: u.apellidos || '',
          email: u.email,
          telefono: u.telefono || '',
          rol,
          tipoUsuario: u.tipoUsuario || 'cosmetologa',
          cabinaId: u.cabina?.id || u.cabinaId || 1
        });
      }),
      map(() => null),
      catchError((err) => of(err.error?.mensaje || 'Correo o contraseña incorrectos'))
    );
  }

  registrar(datos: RegistroCliente): Observable<string | null> {
    const payload = {
      ...datos,
      email: datos.email.trim().toLowerCase()
    };

    return this.http.post<any>(this.apiClientes, payload).pipe(
      tap((c) => {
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
      catchError((err) => of(err.error?.mensaje || 'No se pudo registrar la cuenta'))
    );
  }

  registrarPersonal(datos: RegistroPersonal): Observable<string | null> {
    const payload = {
      ...datos,
      email: datos.email.trim().toLowerCase(),
      tipoUsuario: 'cosmetologa'
    };

    return this.http.post<any>(this.apiCosmetologos, payload).pipe(
      tap((u) => {
        this.abrir({
          id: u.id,
          nombre: u.nombre,
          apellidos: '',
          email: u.email,
          rol: 'personal',
          tipoUsuario: u.tipoUsuario || 'cosmetologa',
          cabinaId: u.cabina?.id || u.cabinaId || 1
        });
      }),
      map(() => null),
      catchError((err) => of(err.error?.mensaje || 'No se pudo registrar al integrante del equipo'))
    );
  }

  cerrar(): void {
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
}