import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Rol } from '../../modelos/iniciarSesion';
import { Autenticacion } from '../../servicios/autenticacion';
import { Avisos } from '../../servicios/avisos';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(Autenticacion);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly avisos = inject(Avisos);

  protected readonly rol = signal<Rol>('cliente');
  protected readonly modo = signal<'entrar' | 'crear'>('entrar');
  protected readonly verClave = signal(false);
  protected readonly error = signal('');

  email = signal('');
  password = signal('');
  nombre = signal('');
  apellidos = signal('');
  telefono = signal('');
  tipoPiel = signal('Normal');

  // Campos para registro de cosmetólogos (equipo)
  especialidadFacial = signal('Limpieza facial profunda');
  experiencia = signal(1);

  protected readonly tiposPiel = ['Normal', 'Seca', 'Grasa', 'Mixta', 'Sensible'];

  cambiarRol(rol: Rol): void {
    this.rol.set(rol);
    this.modo.set('entrar');
    this.error.set('');
  }

  cambiarModo(modo: 'entrar' | 'crear'): void {
    this.modo.set(modo);
    this.error.set('');
  }

  enviar(): void {
    this.error.set('');
    const creando = this.modo() === 'crear';

    if (!/^\S+@\S+\.\S+$/.test(this.email().trim())) {
      this.error.set('Escribe un correo válido');
      return;
    }
    if (this.password().length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (creando) {
      if (this.rol() === 'cliente') {
        if (this.nombre().trim().length < 2 || this.apellidos().trim().length < 2) {
          this.error.set('Escribe tu nombre y apellidos');
          return;
        }
        if (!/^\d{10}$/.test(this.telefono().trim())) {
          this.error.set('Tu teléfono debe tener 10 dígitos');
          return;
        }
      } else {
        if (this.nombre().trim().length < 2) {
          this.error.set('Escribe el nombre del especialista');
          return;
        }
        if (this.especialidadFacial().trim().length < 3) {
          this.error.set('Escribe una especialidad facial');
          return;
        }
        if (this.experiencia() < 1) {
          this.error.set('La experiencia debe ser de al menos 1 año');
          return;
        }
      }
    }

    const peticion$ = creando
      ? this.rol() === 'cliente'
        ? this.auth.registrar({
            nombre: this.nombre().trim(),
            apellidos: this.apellidos().trim(),
            email: this.email().trim(),
            telefono: this.telefono().trim(),
            password: this.password(),
            tipoPiel: this.tipoPiel(),
          })
        : this.auth.registrarPersonal({
            nombre: this.nombre().trim(),
            email: this.email().trim(),
            password: this.password(),
            especialidadFacial: this.especialidadFacial().trim(),
            experiencia: Number(this.experiencia()),
          })
      : this.auth.iniciar({ email: this.email(), password: this.password() }, this.rol());

    peticion$.subscribe({
      next: (fallo) => {
        if (fallo) {
          this.error.set(fallo);
          return;
        }

        this.avisos.mostrar(`💗 ¡Hola, ${this.auth.sesion()?.nombre}!`);
        this.router.navigateByUrl(this.destino());
      },
      error: () => this.error.set('No se pudo completar la solicitud. Inténtalo de nuevo.'),
    });
  }

  private destino(): string {
    if (this.auth.esPersonal()) return '/panel';
    const volver = this.ruta.snapshot.queryParamMap.get('volver');
    return volver && volver.startsWith('/') && !volver.startsWith('//') ? volver : '/cuenta';
  }
}