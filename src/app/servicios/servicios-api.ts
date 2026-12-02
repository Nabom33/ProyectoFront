import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Servicio } from '../modelos/servicio';

@Injectable({ providedIn: 'root' })
export class TablaServicios {
  private http = inject(HttpClient);
  private url = `${environment.apiURL}/Servicios`;

  listar(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.url);
  }

  crear(servicio: Servicio): Observable<Servicio> {
    return this.http.post<Servicio>(this.url, servicio);
  }

  actualizar(nc: string, servicio: Servicio): Observable<void> {
    return this.http.put<void>(`${this.url}?nc=${nc}`, servicio);
  }

  eliminar(nc: string): Observable<void> {
    return this.http.delete<void>(`${this.url}?nc=${nc}`);
  }
}
