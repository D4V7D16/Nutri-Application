# NutriVida

Plataforma web de acompañamiento en alimentación, actividad física y seguimiento de hábitos saludables, dirigida a adultos que buscan orientación sobre qué comer y cómo ejercitarse.

El usuario registra sus datos personales, condiciones de salud, medición base y objetivo. Con esa información y los alimentos de su despensa, la plataforma genera un plan de alimentación y una rutina de ejercicio semanales, muestra su progreso y le advierte cuándo conviene consultar a un profesional.

> La plataforma orienta; no diagnostica. Toda recomendación se muestra con el aviso: *"Esta información es orientativa y no reemplaza la valoración de un profesional de la salud."*

| Parte | Tecnología | Estado |
|---|---|---|
| Frontend | React 19, Vite, TypeScript | Todas las pantallas; los datos se guardan en `localStorage` del navegador |
| Backend | Node.js, Express, MySQL | API de HU-06, HU-07, HU-08, HU-13 a HU-17; falta conectarla al frontend |
| Base de datos | MySQL 8 | Script de creación en `backend/db/schema.sql` |

## Historias de usuario

Formato: **como** *rol*, **quiero** *acción*, **para** *beneficio*. Los criterios de aceptación, la prioridad y la pantalla de cada historia están en [docs/historias-de-usuario.md](docs/historias-de-usuario.md).

### Épica 1. Acceso a la plataforma

| HU | Historia | Responsable |
|---|---|---|
| HU-01 | Como visitante, quiero crear una cuenta con mi nombre, correo y contraseña, para acceder a la plataforma y guardar mi información. | Natalia |
| HU-02 | Como usuario registrado, quiero iniciar sesión con mi correo y contraseña, para acceder a mi información. | Natalia |
| HU-03 | Como usuario, quiero cerrar sesión, para proteger mi información en dispositivos compartidos. | Natalia |
| HU-04 | Como usuario, quiero eliminar mi cuenta y todos mis datos, para ejercer mi derecho de supresión. | Natalia |

### Épica 2. Perfil y diagnóstico inicial

| HU | Historia | Responsable |
|---|---|---|
| HU-05 | Como usuario, quiero registrar mi fecha de nacimiento y mi sexo, para que las recomendaciones se ajusten a mis características. | Natalia |
| HU-06 | Como usuario, quiero registrar mis alergias, intolerancias, enfermedades y restricciones alimentarias, para que los planes no incluyan alimentos ni ejercicios que me afecten. | David |
| HU-07 | Como usuario, quiero registrar mi peso, estatura y nivel de actividad física, para establecer mi punto de partida. | David |
| HU-08 | Como usuario, quiero definir mi objetivo (bajar de peso, mantenerme o ganar masa muscular), para que los planes se orienten a esa meta. | David |

### Épica 3. Despensa

| HU | Historia | Responsable |
|---|---|---|
| HU-09 | Como usuario, quiero registrar los alimentos que tengo en mi despensa con su cantidad, para que el plan de alimentación use lo que tengo disponible. | Loren |
| HU-10 | Como usuario, quiero editar la cantidad de un alimento o eliminarlo, para mantener mi despensa actualizada. | Loren |

### Épica 4. Planes personalizados con IA

| HU | Historia | Responsable |
|---|---|---|
| HU-11 | Como usuario, quiero generar un plan de alimentación semanal, para saber qué comer según mi objetivo y lo que tengo disponible. | Loren |
| HU-12 | Como usuario, quiero consultar mi plan vigente y los anteriores, para seguirlo durante la semana y comparar. | Loren |
| HU-13 | Como usuario, quiero generar una rutina de ejercicio semanal, para complementar mi plan de alimentación según mi nivel. | Jenny |
| HU-14 | Como usuario, quiero consultar mi rutina vigente organizada por día, para seguirla durante la semana. | Jenny |

### Épica 5. Seguimiento del progreso

| HU | Historia | Responsable |
|---|---|---|
| HU-15 | Como usuario, quiero registrar mi peso y nivel de actividad periódicamente, para medir mi avance. | Jenny |
| HU-16 | Como usuario, quiero ver la evolución de mi peso en una gráfica y el historial de mediciones, para saber si me acerco a mi objetivo. | Jenny |

### Épica 6. Advertencias y remisión a profesionales

| HU | Historia | Responsable |
|---|---|---|
| HU-17 | Como usuario, quiero recibir advertencias cuando mis datos indiquen una situación que requiere atención, para saber cuándo consultar a un profesional de la salud. | David |

## Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| `frontend/` | Aplicación web (React + Vite) |
| `backend/` | API (Express + MySQL) |
| `backend/db/` | Script de creación de la base de datos y migraciones |
| `docs/` | Historias de usuario, documento de formulación y [manual técnico](docs/manual-tecnico.md) |

## Cómo levantar el proyecto

Requisitos: Node.js 24 o superior y, para el backend, una base de datos MySQL 8.

### Frontend

Desde la carpeta `frontend`:

```bash
npm install
npm run dev
```

Para comprobar el build de producción:

```bash
npm run build
```

| Variable | Obligatoria | Uso |
|---|---|---|
| `VITE_API_URL` | En producción | URL pública del backend, por ejemplo `https://<servicio>.onrender.com`, sin barra final. Vite la incrusta en el build, así que es pública: no debe contener secretos. Sin definir, el frontend llama a `/api` en su mismo origen |
| `API_PROXY_TARGET` | No | Solo en desarrollo: destino del proxy de Vite para `/api` (`http://localhost:3001`) |

El despliegue (backend en Render, frontend en Vercel) se describe en [docs/despliegue.md](docs/despliegue.md).

El plan de alimentación (HU-11) y la rutina (HU-13) se generan con Claude cuando `API_KEY` está definida. Sin ella, o si la respuesta no pasa la validación, se usa un plan de respaldo generado por reglas. Las calorías son estimadas y el menú es orientativo.

### Base de datos

| Situación | Script |
|---|---|
| Base de datos nueva | `backend/db/schema.sql` |
| Base de datos creada antes de HU-06 a HU-08 y HU-17 | `backend/db/migrations/001_hu06_hu07_hu08_hu17.sql` |
| Base de datos sin las tablas de rutina (HU-13, HU-14) | `backend/db/migrations/002_hu13_hu14_routines.sql` |
| Base de datos sin `routines.generation_mode` ni `routines.ai_model` | `backend/db/migrations/003_hu13_hu14_ai_routine.sql` |
| Base de datos sin la despensa ni las columnas de generación de `meal_plans` (HU-09 a HU-12) | `backend/db/migrations/004_hu09_hu12_pantry_meal_plans.sql` |
| Base de datos sin `users.password_changed_at` (HU-02). Obligatoria aunque no se use la recuperación de contraseña: la autenticación lee esa columna en cada petición con sesión | `backend/db/migrations/005_hu02_password_reset.sql` |

Las migraciones se aplican en orden y se pueden ejecutar más de una vez. Al final muestran una lista de verificación en la que todas las filas deben decir `OK`.

### Backend

1. Crear `backend/.env` con estas variables:

   | Variable | Obligatoria | Uso |
   |---|---|---|
   | `DATABASE_URL` | Sí | `mysql://usuario:clave@host:puerto/nutri_app?ssl-mode=REQUIRED` |
   | `JWT_SECRET` | Sí | Firma de los tokens; mínimo 32 caracteres |
   | `PORT` | No | Puerto de la API (3000). En local usar `3001`, que es el destino del proxy de Vite |
   | `API_KEY` | No | API key de Claude. Sin ella, los planes y rutinas usan el respaldo por reglas |
   | `AI_MODEL` | No | Modelo de Claude (`claude-opus-5-5` por defecto) |
   | `NODE_ENV` | No | `development`, `test` o `production` |
   | `DATABASE_CA_PATH` | No | Certificado CA; con él se verifica el servidor de la base de datos |
   | `APP_TIMEZONE` | No | Zona horaria para validar fechas (`America/Bogota`) |
   | `TRUST_PROXY` | No | Detrás de un proxy inverso (Render, Railway, balanceador): número de proxies de confianza, normalmente `1`; también `true` o `false`. Sin definir, la IP del cliente es la de la conexión |
   | `APP_URL` | En producción | URL pública del frontend, base de los enlaces de recuperación de contraseña y único origen admitido por CORS (`http://localhost:5173` fuera de producción) |
   | `SMTP_HOST` | No | Servidor SMTP para enviar correos |
   | `SMTP_PORT` | No | Puerto SMTP (587) |
   | `SMTP_SECURE` | No | `true` para TLS directo (puerto 465); `false` usa STARTTLS (por defecto) |
   | `SMTP_USER` | No | Usuario SMTP |
   | `SMTP_PASS` | No | Contraseña SMTP |
   | `MAIL_FROM` | No | Remitente, por ejemplo `NutriVida <no-reply@dominio.com>` |

   SMTP no hace falta por ahora: el frontend no muestra la recuperación de contraseña, aunque sus endpoints siguen disponibles. El correo se activa solo si `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM` están definidos; si se definen algunos y faltan otros, la API no arranca. Sin SMTP, fuera de producción los correos se imprimen en la consola (allí aparece el enlace de recuperación); en producción solo se registra una advertencia y el correo no se envía.

   `TRUST_PROXY=true` confía en cualquier `X-Forwarded-For`, así que un cliente podría falsear su IP y saltarse el límite de intentos de autenticación; es preferible indicar el número de proxies.

   Sin `ssl-mode` en la URL, la conexión no se cifra. Con `REQUIRED` y sin CA se cifra, pero no se verifica el servidor. Un `JWT_SECRET` se genera con:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

2. Desde la carpeta `backend`:

   ```bash
   npm install
   npm run dev
   ```

3. Comprobar que responde: `GET http://localhost:3000/api/health` devuelve `{ "status": "ok" }`.

Otros comandos:

| Comando | Uso |
|---|---|
| `npm start` | Inicia la API sin recarga automática |
| `npm test` | Pruebas unitarias |
| `npm run typecheck` | Revisión de tipos |
| `npm run token -- <id>` | Genera un token de desarrollo para un usuario existente |

### Autenticación

1. `POST /api/auth/register` o `POST /api/auth/login` devuelven `{ token, user }`.
2. Las rutas privadas reciben `Authorization: Bearer <token>`: un JWT HS256 firmado con `JWT_SECRET`, con `users.id` en `sub`, que vence a las 8 horas, o a los 7 días si el inicio de sesión envía `remember: true` ("Recordarme").
3. El cierre de sesión (HU-03) ocurre en el cliente: descarta el token. No hay endpoint porque los tokens no se guardan en el servidor; una cuenta eliminada o inactiva deja de ser aceptada aunque su token no haya vencido.
4. Recuperación de contraseña (HU-02, oculta en el frontend por ahora): `POST /api/auth/password/forgot` envía al correo un enlace `${APP_URL}/restablecer-contrasena?token=<token>` que vence a los 30 minutos y sirve una sola vez; pedir otro anula el anterior. `POST /api/auth/password/reset` fija la nueva contraseña y cierra todas las sesiones abiertas: el servidor guarda `users.password_changed_at` y rechaza los tokens emitidos antes de ese segundo.

- Las contraseñas se guardan con scrypt (`node:crypto`) y sal aleatoria. Deben tener entre 8 y 128 caracteres, al menos un número y un carácter especial, igual que el formulario de registro.
- Un correo desconocido, una cuenta inactiva o una contraseña incorrecta responden lo mismo: `401 INVALID_CREDENTIALS`.
- Registro e inicio de sesión admiten 10 intentos cada 15 minutos por correo, vengan de la IP que vengan, y 30 por IP sin importar el correo; un inicio de sesión correcto reinicia el conteo de su correo. Eliminar la cuenta (`DELETE /api/auth/me`) admite 5 intentos cada 15 minutos por usuario. Pedir el enlace de recuperación admite 10 solicitudes cada 15 minutos por IP y 3 por correo; restablecer la contraseña, 10 cada 15 minutos por IP. Al superar un límite responden `429 TOO_MANY_REQUESTS` con `Retry-After`. El conteo vive en la memoria del proceso: se reinicia al reiniciar la API y no se comparte entre instancias.
- Para pruebas manuales sin pasar por el inicio de sesión, `npm run token -- <id>` genera un token de un usuario existente; no funciona con `NODE_ENV=production`.

### Endpoints

| Método y ruta | Historia | Descripción |
|---|---|---|
| `GET /api/health` | — | Estado de la API (pública) |
| `POST /api/auth/register` | HU-01 | Pública. `{ name, email, password, acceptTerms: true }` → `201 { token, user }`; `409 EMAIL_TAKEN` si el correo ya existe |
| `POST /api/auth/login` | HU-02 | Pública. `{ email, password, remember? }` → `{ token, user }`; `401 INVALID_CREDENTIALS`. `remember: true` emite un token de 7 días |
| `POST /api/auth/password/forgot` | HU-02 | Pública. `{ email }` → `202 {}` exista o no la cuenta; envía el enlace solo a cuentas activas |
| `POST /api/auth/password/reset` | HU-02 | Pública. `{ token, password }` → `204`; misma regla de contraseña que el registro. Enlace inválido, vencido o ya usado: `400 INVALID_RESET_TOKEN` |
| `GET /api/auth/me` | HU-02 | `{ user }`, el usuario de la sesión |
| `DELETE /api/auth/me` | HU-04 | `{ password }` → `204`; elimina la cuenta y todos sus datos. Contraseña incorrecta: `401 INVALID_CREDENTIALS` |
| `GET /api/profile` | HU-05 | `{ profile: { name, email, birthDate, sex } }`; `birthDate` y `sex` son `null` si aún no se registraron |
| `PUT /api/profile` | HU-05 | `{ name, birthDate: "YYYY-MM-DD", sex: "female" \| "male" }` → `{ profile }`; edad entre 13 y 120 años |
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
| `GET /api/routine` | HU-14 | `{ routine }`, la rutina vigente o `null` |
| `POST /api/routine/generate` | HU-13 | Genera la rutina de la semana con la última medición, el objetivo activo y las condiciones |

`previousOutcome` (`achieved` o `abandoned`) es obligatorio en `PUT /api/goals/active` al cambiar el tipo del objetivo activo. `POST /api/routine/generate` responde `409 PREREQUISITES_MISSING` si falta la medición o el objetivo activo.

`POST /api/routine/generate` y `POST /api/meal-plans/generate` admiten 6 solicitudes por hora y usuario cada uno, con contadores separados; cuentan todas, también las que terminan en el generador determinista o en error. Al superar el límite responden `429 TOO_MANY_REQUESTS` con `Retry-After`. Cada generación tiene 100 segundos para obtener una respuesta válida de la IA; si se agotan, se guarda el plan o la rutina del generador determinista (`generationMode: "fallback"`).

Los errores tienen la forma `{ "error": { "code", "message", "details"? } }`.
