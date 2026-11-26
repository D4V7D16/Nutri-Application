# Nutri-Application
## HU-09 a HU-12 (implementación local de demostración)

- **HU-09:** alta de alimentos con nombre, cantidad numérica, unidad (`g`, `kg`, `ml`, `l`, `unidades`) y categoría. Si no se selecciona otra categoría, se usa `Otros`.
- **HU-10:** inventario agrupado por categoría, búsqueda, edición y eliminación. Los planes guardan una copia de sus comidas, por lo que los cambios posteriores de la despensa no alteran planes ya creados.
- **HU-11:** generación simulada de siete días, con desayuno, almuerzo, dos refrigerios y cena. Antes de generar se comprueba que exista perfil (nombre y correo), al menos una medición y un objetivo activo. El generador toma en cuenta el objetivo, el nivel de actividad, las alergias/intolerancias registradas y alimentos de la despensa.
- **HU-12:** plan vigente e historial de planes anteriores en modo de solo lectura.

La generación es **simulada**: no consume una API externa ni requiere API key. Las calorías son estimadas y el menú es orientativo, no una prescripción nutricional.

### Ejecutar localmente

Desde la carpeta `frontend`:

```bash
npm install
npm run dev
```

Para comprobar el build de producción:

```bash
npm run build
```

## Backend: HU-06, HU-07, HU-08 y HU-17

API en Express con MySQL. El frontend todavía guarda estos datos en `localStorage`; falta conectarlo a la API.

### Configuración

Variables en `backend/.env`:

| Variable | Obligatoria | Uso |
|---|---|---|
| `DATABASE_URL` | Sí | `mysql://usuario:clave@host:puerto/nutri_app?ssl-mode=REQUIRED` |
| `JWT_SECRET` | Sí | Firma de los tokens; mínimo 32 caracteres |
| `PORT` | No | Puerto de la API (3000) |
| `NODE_ENV` | No | `development`, `test` o `production` |
| `DATABASE_CA_PATH` | No | Certificado CA; con él se verifica el servidor de la base de datos |
| `APP_TIMEZONE` | No | Zona horaria para validar fechas (`America/Bogota`) |

Sin `ssl-mode` en la URL, la conexión no se cifra. Con `REQUIRED` y sin CA se cifra, pero no se verifica el servidor.

### Migración

Antes de iniciar la API, ejecutar `backend/db/migrations/001_hu06_hu07_hu08_hu17.sql` sobre la base de datos existente. Una base de datos nueva se crea con `backend/db/schema.sql`.

### Ejecución

Desde la carpeta `backend`:

```bash
npm install
npm run dev
npm run typecheck
npm test
```

### Autenticación

Las rutas privadas reciben `Authorization: Bearer <token>`: un JWT HS256 firmado con `JWT_SECRET`, con `users.id` en `sub` y fecha de expiración. El inicio de sesión (HU-02) debe emitirlo con `signAccessToken` (`src/shared/auth/accessToken.ts`). Mientras tanto, en desarrollo se genera uno para un usuario existente:

```bash
npm run token -- 1
```

### Endpoints

| Método y ruta | Historia | Descripción |
|---|---|---|
| `GET /api/health` | — | Estado de la API (pública) |
| `GET /api/health-conditions` | HU-06 | `{ conditions, noConditionsDeclared }` |
| `POST /api/health-conditions` | HU-06 | Registra una condición |
| `PUT /api/health-conditions/:id` | HU-06 | Edita una condición |
| `DELETE /api/health-conditions/:id` | HU-06 | Elimina una condición |
| `PUT /api/health-conditions/declaration` | HU-06 | `{ noConditionsDeclared }` |
| `GET /api/measurements` | HU-07 | `{ measurements }`, de la más reciente a la más antigua |
| `POST /api/measurements` | HU-07 | Registra una medición y devuelve el IMC de referencia |
| `GET /api/goals` | HU-08 | `{ active, history }` |
| `PUT /api/goals/active` | HU-08 | Crea, edita o reemplaza el objetivo activo |
| `GET /api/setup-status` | HU-06 a HU-08 | Avance de la configuración inicial |
| `GET /api/warnings` | HU-17 | `{ warnings, unreadCount }` |
| `PATCH /api/warnings/:id/read` | HU-17 | Marca un aviso como leído |
| `PATCH /api/warnings/read` | HU-17 | Marca todos los avisos como leídos |

`previousOutcome` (`achieved` o `abandoned`) es obligatorio en `PUT /api/goals/active` al cambiar el tipo del objetivo activo.

Los errores tienen la forma `{ "error": { "code", "message", "details"? } }`.
