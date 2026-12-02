import { Injectable } from '@angular/core';

export interface Coordenadas {
  lat: number;
  lng: number;
  precision?: number;
}

@Injectable({
  providedIn: 'root',
})
export class UbicacionService {
  readonly sucursalPrincipal: Coordenadas = {
    lat: 19.8186,
    lng: -97.3596,
  };

  obtenerUbicacionActual(): Promise<Coordenadas> {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Tu navegador no soporta geolocalización.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (posicion) => {
          resolve({
            lat: posicion.coords.latitude,
            lng: posicion.coords.longitude,
            precision: posicion.coords.accuracy,
          });
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(
                new Error(
                  'Permiso de ubicación denegado. Actívalo en tu navegador para ver tu cercanía a Mapache Glam.',
                ),
              );
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error('No fue posible determinar tu ubicación actual.'));
              break;
            case error.TIMEOUT:
              reject(new Error('Se agotó el tiempo de espera al obtener tu ubicación.'));
              break;
            default:
              reject(new Error('Ocurrió un error al consultar la geolocalización.'));
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        },
      );
    });
  }

  calcularDistanciaKm(origen: Coordenadas, destino: Coordenadas): number {
    const radioTierraKm = 6371;
    const dLat = this.aRadianes(destino.lat - origen.lat);
    const dLng = this.aRadianes(destino.lng - origen.lng);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.aRadianes(origen.lat)) *
        Math.cos(this.aRadianes(destino.lat)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((radioTierraKm * c).toFixed(2));
  }

  private aRadianes(grados: number): number {
    return (grados * Math.PI) / 180;
  }
}
