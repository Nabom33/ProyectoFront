import { Service, computed, inject, signal } from '@angular/core';
import { Credenciales, RegistroCliente, Rol, Sesion } from '../modelos/iniciarSesion';
import { Directorio } from './directorio';

/** DEMO: contraseña común para todo el personal de ejemplo. Con backend real se verifica en el servidor. */
const CLAVE_DEMO_PERSONAL = 'equipo1234';
const LLAVE = 'mg_sesion';

@Service()
export class Autenticacion {
  private readonly directorio = inject(Directorio);

  private readonly _sesion = signal<Sesion | null>(this.leer());
  readonly sesion = this._sesion.asReadonly();

  readonly autenticado = computed(() => this._sesion() !== null);
  readonly esCliente = computed(() => this._sesion()?.rol === 'cliente');
  readonly esPersonal = computed(() => this._sesion()?.rol === 'personal');
  readonly esAdmin = computed(
    () => this._sesion()?.rol === 'personal' && this._sesion()?.tipoUsuario === 'ADMIN',
  );

  /** Devuelve null si todo salió bien, o el mensaje de error. */
  iniciar(cred: Credenciales, rol: Rol): string | null {
    const email = cred.email.trim().toLowerCase();

    if (rol === 'cliente') {
      const c = this.directorio.clientes().find((x) => x.email.toLowerCase() === email && x.password === cred.password);
      if (!c) return 'Correo o contraseña incorrectos';
      this.abrir({ id: c.id, nombre: c.nombre, apellidos: c.apellidos, email: c.email, telefono: c.telefono, rol: 'cliente' });
      return null;
    }

    const p = this.directorio.integrantes().find((x) => x.email.toLowerCase() === email);
    if (!p || cred.password !== CLAVE_DEMO_PERSONAL) return 'Correo o contraseña incorrectos';
    this.abrir({ id: p.id, nombre: p.nombre, apellidos: p.apellidos, email: p.email, rol: 'personal', tipoUsuario: p.tipoUsuario, cabinaId: p.cabinaId });
    return null;
  }

  registrar(datos: RegistroCliente): string | null {
    const email = datos.email.trim().toLowerCase();
    if (this.directorio.clientes().some((c) => c.email.toLowerCase() === email)) {
      return 'Ese correo ya tiene una cuenta. ¡Inicia sesión!';
    }
    const c = this.directorio.agregarCliente({ ...datos, email });
    this.abrir({ id: c.id, nombre: c.nombre, apellidos: c.apellidos, email: c.email, telefono: c.telefono, rol: 'cliente' });
    return null;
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
