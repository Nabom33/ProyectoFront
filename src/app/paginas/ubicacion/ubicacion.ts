import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';

@Component({
  selector: 'app-ubicacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ubicacion.html',
  styleUrl: './ubicacion.css',
})
export class Ubicacion implements AfterViewInit, OnDestroy {
  private map!: L.Map;
  private marcadorUsuario?: L.Marker;
  private lineaRuta?: L.Polyline;

  // Coordenadas fijas de Mapache GLAM (cámbialas por las de tu local)
  readonly localCoords: [number, number] = [19.8167, -97.3596];

  latitudUsuario: number | null = null;
  longitudUsuario: number | null = null;
  distanciaTexto: string = '';
  mensajeEstado: string = 'Presiona el botón para calcular la ruta desde tu ubicación.';
  errorMensaje: string = '';
  yaLlego: boolean = false;

  ngAfterViewInit(): void {
    this.configurarIconosLeaflet();
    this.iniciarMapa();
  }

  private configurarIconosLeaflet(): void {
    // Evita que el ícono del marcador salga roto en Angular
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }

  private iniciarMapa(): void {
    this.map = L.map('mapa-local').setView(this.localCoords, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    // Marcador fijo del local
    L.marker(this.localCoords)
      .addTo(this.map)
      .bindPopup('<b>Mapache GLAM</b><br>¡Aquí te esperamos!')
      .openPopup();
  }

  obtenerUbicacionYRuta(): void {
    this.errorMensaje = '';
    this.yaLlego = false;

    if (!navigator.geolocation) {
      this.errorMensaje = 'Tu navegador no soporta geolocalización.';
      return;
    }

    this.mensajeEstado = 'Solicitando permiso y obteniendo tu ubicación...';

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        this.latitudUsuario = posicion.coords.latitude;
        this.longitudUsuario = posicion.coords.longitude;
        const userCoords: [number, number] = [this.latitudUsuario, this.longitudUsuario];

        // Quitar marcador y línea anteriores si ya se había presionado el botón
        if (this.marcadorUsuario) this.map.removeLayer(this.marcadorUsuario);
        if (this.lineaRuta) this.map.removeLayer(this.lineaRuta);

        // Agregar marcador del usuario
        this.marcadorUsuario = L.marker(userCoords)
          .addTo(this.map)
          .bindPopup('<b>Tu ubicación actual</b>')
          .openPopup();

        // Dibujar línea de ruta entre usuario y local
        this.lineaRuta = L.polyline([userCoords, this.localCoords], {
          color: '#c2185b',
          weight: 4,
          dashArray: '8, 8',
        }).addTo(this.map);

        // Ajustar zoom para que se vean ambos puntos
        this.map.fitBounds(this.lineaRuta.getBounds(), { padding: [40, 40] });

        // Calcular distancia aproximada en metros
        const distanciaMetros = this.map.distance(userCoords, this.localCoords);

        if (distanciaMetros <= 50) {
          this.yaLlego = true;
          this.distanciaTexto = `${Math.round(distanciaMetros)} metros`;
          this.mensajeEstado = '¡Ya llegaste a Mapache GLAM!';
        } else if (distanciaMetros < 1000) {
          this.distanciaTexto = `${Math.round(distanciaMetros)} metros`;
          this.mensajeEstado = 'Ruta calculada correctamente.';
        } else {
          this.distanciaTexto = `${(distanciaMetros / 1000).toFixed(2)} km`;
          this.mensajeEstado = 'Ruta calculada correctamente.';
        }
      },
      (error) => {
        this.mensajeEstado = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            this.errorMensaje = 'Permiso denegado. Activa la ubicación en tu navegador para ver la ruta.';
            break;
          case error.POSITION_UNAVAILABLE:
            this.errorMensaje = 'No se pudo determinar tu ubicación actual.';
            break;
          case error.TIMEOUT:
            this.errorMensaje = 'Se agotó el tiempo de espera al buscar tu ubicación.';
            break;
          default:
            this.errorMensaje = 'Ocurrió un error al obtener tu ubicación.';
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}