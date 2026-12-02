# Backend de Mapache Glam

## Requisitos

- Java 17 o superior
- MySQL
- Node.js compatible con Angular CLI 22 (Node 24.15+ o 22.22.3+)

## Configuración

Crear la base de datos `mapache_glam` y definir la contraseña de MySQL **en la misma terminal** desde la que se inicia Spring Boot. No compartas ni guardes la contraseña en el repositorio.

En CMD:

```cmd
set "DB_PASSWORD=TU_CLAVE_DE_MYSQL"
```

En PowerShell:

```powershell
$env:DB_PASSWORD = "TU_CLAVE_DE_MYSQL"
```

Iniciar la API desde esta carpeta:

```powershell
.\mvnw.cmd spring-boot:run
```

La API escucha en `http://localhost:8080`. Hibernate actualiza las tablas existentes; antes de aceptar citas se necesita al menos una cabina, cosmetóloga y servicio facial en la base de datos. Se pueden registrar mediante `POST /api/cabinas`, `POST /api/cosmetologos` y `POST /api/faciales`.

El usuario predeterminado es `root`; puedes cambiarlo con `DB_USER`. Si aparece `using password: NO`, la variable no está definida en esa terminal. Si aparece `using password: YES`, revisa que sea la contraseña de MySQL. Si el error indica que no puede conectarse a `localhost:3306`, inicia el servicio de MySQL.

## Frontend

En la raíz del proyecto:

```powershell
npm ci
npm start
```

El frontend usa `http://localhost:8080/api` y el WebSocket de `http://localhost:8080/ws-mapache`, configurados en `src/environments/environment.ts`. Cambia esos valores si el backend se ejecuta en otro host.

El registro e inicio de sesión de clientes usan `/api/clientes`; el personal debe existir previamente en `/api/cosmetologos`. Las citas se guardan en `/api/citas`, y sus cambios se notifican por STOMP.
