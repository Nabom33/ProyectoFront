/**
 * Interruptor de la conexión con la base de datos.
 *  - false → todo funciona en memoria (para probar y exponer sin backend)
 *  - true  → usa la API REST de abajo
 */
export const USAR_API: boolean = false;

/** Dirección base de la API de tu equipo (ajusta puerto y prefijo). */
export const API_URL = 'http://localhost:8080/api';
