import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Credenciales, RegistroCliente, Rol, Sesion } from '../modelos/iniciarSesion';
import { Directorio } from './directorio';
import { environment } from '../../environments/environment';

const CLAVE_DEMO_PERSONAL = 'equipo1234';
const LLAVE = 'mg_sesion';

@Injectable({
  providedIn: 'root'
})
export class Autenticacion {
  private readonly http = inject(HttpClient);
  private readonly directorio = inject(Directorio);
  private readonly apiUrl = `${environment.apiURL}/clientes`;

  private readonly _sesion = signal<Sesion | null>(this.leer());
  readonly sesion = this._sesion.asReadonly();

  readonly autenticado = computed(() => this._sesion() !== null);
  readonly esCliente = computed(() => this._sesion()?.rol === 'cliente');
  readonly esPersonal = computed(() => this._sesion()?.rol === 'personal');

  /** Devuelve un Observable con null si todo salió bien, o el mensaje de error. */
  iniciar(cred: Credenciales, rol: Rol): Observable<string | null> {
    const email = cred.email.trim().toLowerCase();

    if (rol === 'cliente') {
      return this.http.post<any>(`${this.apiUrl}/login`, { email, password: cred.password }).pipe(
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
        catchError((err) => of(err.error?.mensaje || 'Correo o contraseña incorrectos'))
      );
    }

    const p = this.directorio.integrantes().find((x) => x.email.toLowerCase() === email);
    if (!p || cred.password !== CLAVE_DEMO_PERSONAL) {
      return of('Correo o contraseña incorrectos');
    }
    this.abrir({
      id: p.id,
      nombre: p.nombre,
      apellidos: p.apellidos,
      email: p.email,
      rol: 'personal',
      tipoUsuario: p.tipoUsuario,
      cabinaId: p.cabinaId
    });
    return of(null);
  }

  registrar(datos: RegistroCliente): Observable<string | null> {
    const payload = {
      ...datos,
      email: datos.email.trim().toLowerCase()
    };

    return this.http.post<any>(this.apiUrl, payload).pipe(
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

  cerrar(): void {
    this._sesion.set(null);
    try { sessionStorage.removeItem(LLAVE); } catch { /* sin storage */ }
  }

  rutaInicio(): string {
    return this.esPersonal() ? '/panel' : '/cuenta';
  }

  private abrir(sesion: Sesion): void {
    this._sesion.set(sesion);
    try { sessionStorage.setItem(LLAVE, JSON.stringify(sesion)); } catch { /* sin storage */ }
  }

  private leer(): Sesion | null {
    try {
      const texto = sessionStorage.getItem(LLAVE);
      return texto ? (JSON.parse(texto) as Sesion) : null;
    } catch {
      return null;
    }
  }
}