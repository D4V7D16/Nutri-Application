# Despliegue: backend en Render y frontend en Vercel

Vercel sirve el frontend como archivos estáticos. El navegador llama directamente al backend en Render, cuya URL se fija en el build con `VITE_API_URL`; el backend solo admite por CORS el origen indicado en `APP_URL`. La base de datos es MySQL en Aiven.

```text
Navegador ──► Vercel (frontend estático)
Navegador ──► Render (proxy ──► backend Docker) ──► Aiven MySQL
```

| Archivo | Para qué sirve |
|---------|----------------|
| `render.yaml` | Blueprint de Render: define el servicio web `nutri-backend` (Docker, plan gratuito, región `virginia`). |
| `backend/Dockerfile` | Imagen de Node 24 que ejecuta `src/server.ts` como usuario sin privilegios. |
| `frontend/vercel.json` | Configura el build de Vite y sirve `index.html` para todas las rutas (React Router). |

## Antes de empezar

| Requisito | Dónde se obtiene |
|-----------|------------------|
| URI de conexión de Aiven (`mysql://...?ssl-mode=REQUIRED`) | Consola de Aiven > servicio MySQL > *Overview* > *Service URI*. |
| Certificado CA de Aiven (`ca.pem`) | Consola de Aiven > servicio MySQL > *Overview* > *CA certificate* > *Download*. |
| Dominio público del frontend (por ejemplo, `https://nutri.vercel.app`) | Proyecto de Vercel > *Domains*. |
| Migraciones aplicadas en Aiven, incluida la migración 005, **antes** de desplegar el backend | Carpeta `backend/db/migrations/`. La migración 005 es obligatoria aunque no se use la recuperación de contraseña: el middleware de autenticación lee `users.password_changed_at` en cada petición con sesión. Sin ella, todas esas rutas fallan con error 500. |

No hace falta un proveedor de correo: la recuperación de contraseña está oculta en el frontend por ahora. Ver [Correo (opcional)](#correo-opcional).

## Paso a paso

1. **Elegir la rama de despliegue.** Render despliega la rama desde la que se crea el Blueprint y vuelve a desplegar con cada commit en ella (`autoDeployTrigger: commit`). Se recomienda `main`. Solo los cambios dentro de `backend/` disparan un nuevo despliegue.
2. **Crear el servicio desde el Blueprint.** En Render: *New* > *Blueprint* > conectar el repositorio > elegir la rama. Render lee `render.yaml` y pide los valores marcados como secretos: `DATABASE_URL`, `APP_URL` y `API_KEY` (tabla de [variables](#variables-de-entorno)). Escribirlos y pulsar *Apply*.
3. **Subir el certificado de Aiven como secret file.** Servicio `nutri-backend` > *Environment* > *Secret Files* > *Add file*:
   - *File name*: `aiven-ca.pem` (debe coincidir exactamente; `DATABASE_CA_PATH=/etc/secrets/aiven-ca.pem`).
   - *Contents*: pegar el contenido completo de `ca.pem`, incluidas las líneas `BEGIN/END CERTIFICATE`.
   - Guardar eligiendo en el menú de guardado la opción que vuelve a desplegar el servicio.

   > Si el primer despliegue falla con `ENOENT: ... /etc/secrets/aiven-ca.pem`, es porque el archivo aún no existía. Súbalo y lance *Manual Deploy* > *Deploy latest commit*.
4. **Esperar el health check.** Render marca el servicio como *Live* cuando `GET /api/health` responde `{"status":"ok"}`. Copiar la URL pública, por ejemplo `https://nutri-backend-xxxx.onrender.com`.
5. **Apuntar el frontend al backend.** En Vercel: *Settings* > *Environment Variables* > añadir `VITE_API_URL=https://<servicio>.onrender.com` (sin barra final) para los entornos *Production* y *Preview*. Vite incrusta el valor en el build, así que no es un secreto y cualquier cambio exige volver a desplegar.
6. **Comprobar la raíz del proyecto en Vercel.** *Settings* > *Build and Deployment* > *Root Directory* = `frontend`. Si no, Vercel no lee `frontend/vercel.json`.
7. **Redesplegar el frontend.** *Deployments* > último despliegue > *Redeploy*, o hacer commit y push. Sin un nuevo build, el frontend sigue sin conocer `VITE_API_URL`.
8. **Verificar de extremo a extremo.**
   - `https://<servicio>.onrender.com/api/health` devuelve `{"status":"ok"}`.
   - Registrarse e iniciar sesión desde el dominio de Vercel (esto sí prueba la conexión con Aiven; el health check no consulta la base de datos). En las herramientas de desarrollo del navegador, pestaña *Network*, las peticiones van a `onrender.com` y no aparecen errores de CORS.
   - Navegar a una ruta interna de la aplicación y recargar el navegador: debe cargar la aplicación, no un 404.
9. **Confirmar `APP_URL`.** Debe coincidir exactamente con el dominio de Vercel: esquema y host, sin barra final (por ejemplo, `https://nutri.vercel.app`). Se usa en los enlaces de los correos de recuperación de contraseña y es el único origen que el backend admite por CORS: si no coincide, el navegador bloquea las peticiones con un error de CORS. Si cambia el dominio, actualizarla en Render (*Environment*) y redesplegar.

> Los despliegues de *Preview* de Vercel usan otros dominios, distintos de `APP_URL`, por lo que el backend no los admite y sus peticiones fallan por CORS. Es el comportamiento esperado: solo el dominio de producción usa el backend.

## Variables de entorno

### Backend (Render)

Las variables con valor fijo ya vienen en `render.yaml`. Las marcadas como secretas se piden solo al crear el Blueprint; después se editan en *Environment* del servicio.

| Variable | ¿Obligatoria? | Valor u origen |
|----------|---------------|----------------|
| `DATABASE_URL` | Sí | *Service URI* de Aiven. Debe conservar `?ssl-mode=REQUIRED` (ver tabla siguiente). |
| `JWT_SECRET` | Sí | La genera Render (valor aleatorio de 256 bits, 44 caracteres). No cambiarla: invalida todas las sesiones. Si se define a mano, mínimo 32 caracteres. |
| `APP_URL` | Sí, en producción | Dominio público de Vercel, por ejemplo `https://nutri.vercel.app`. Base de los enlaces de recuperación y único origen admitido por CORS. Sin ella el backend no arranca. |
| `API_KEY` | No | Clave de la API de Anthropic. Sin ella, planes y rutinas se generan con los generadores deterministas. |
| `SMTP_HOST` | No* | Servidor SMTP del proveedor. No está en `render.yaml`. |
| `SMTP_USER` | No* | Usuario SMTP del proveedor. No está en `render.yaml`. |
| `SMTP_PASS` | No* | Contraseña o clave SMTP del proveedor. No está en `render.yaml`. |
| `MAIL_FROM` | No* | Remitente, por ejemplo `Nutri <no-reply@dominio.com>`. Debe estar verificado en el proveedor. No está en `render.yaml`. |
| `SMTP_PORT` | Fija | `2525` (ver [Correo (opcional)](#correo-opcional)). Sin efecto mientras no haya SMTP. |
| `SMTP_SECURE` | Fija | `false` (STARTTLS en el puerto 2525). Usar `true` solo con el puerto 465, que Render gratuito bloquea. |
| `DATABASE_CA_PATH` | Fija | `/etc/secrets/aiven-ca.pem`. |
| `TRUST_PROXY` | Fija | `1` (ver [TRUST_PROXY](#trust_proxy)). |
| `NODE_ENV` | Fija | `production`. |
| `APP_TIMEZONE` | Fija | `America/Bogota`. |
| `PORT` | No definir | Render la inyecta (por defecto `10000`) y el backend la usa. |

\* No se usan por ahora: la recuperación de contraseña está oculta en el frontend. Si se activa, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM` van juntas (o las cuatro o ninguna) y se añaden a mano en *Environment* del servicio. Con ninguna, el backend arranca y no envía correos.

### Frontend (Vercel)

| Variable | ¿Obligatoria? | Valor u origen |
|----------|---------------|----------------|
| `VITE_API_URL` | Sí | URL pública de Render, por ejemplo `https://nutri-backend-xxxx.onrender.com`, sin barra final. Se define en *Production* y *Preview*. |

**Nunca** guardar `API_KEY`, `JWT_SECRET`, `SMTP_PASS` ni `DATABASE_URL` en Vercel: toda variable `VITE_*` termina en el código que descarga el navegador. `API_PROXY_TARGET` solo se usa en desarrollo.

### Valores de `ssl-mode` en `DATABASE_URL`

| `ssl-mode` | Comportamiento | ¿Usar con Aiven? |
|------------|----------------|------------------|
| (ausente) o `DISABLED` | Sin TLS. | No: Aiven rechaza la conexión. |
| `REQUIRED` | Cifra. Verifica el certificado solo si `DATABASE_CA_PATH` está definido. | **Sí** (recomendado, con el CA). |
| `VERIFY_CA` | Cifra y verifica la cadena con el CA. | Sí, con el CA. |
| `VERIFY_IDENTITY` | Además verifica que el host coincida con el certificado. | Sí, con el CA. |

## Correo (opcional)

El correo solo sirve para la recuperación de contraseña, que el frontend no muestra por ahora; los endpoints del backend siguen disponibles. No hace falta configurar SMTP para desplegar.

Si en el futuro se activa, tener en cuenta que Render bloquea en los servicios gratuitos el tráfico saliente por los puertos `25`, `465` y `587` ([documentación](https://render.com/docs/free#other-limitations)). Por eso `render.yaml` fija `SMTP_PORT=2525`.

- Usar un proveedor que ofrezca SMTP en el puerto 2525 (por ejemplo, Brevo, Mailgun, SendGrid o Mailjet).
- Gmail no ofrece el puerto 2525: no funciona desde Render gratuito.

La migración 005 sigue siendo obligatoria aunque no se configure el correo: el backend la usa en cada petición autenticada.

## TRUST_PROXY

El limitador de intentos de autenticación identifica al cliente por `req.ip` (cada 15 minutos: 30 intentos por IP en cada ruta de autenticación y 10 solicitudes de recuperación de contraseña). Express calcula `req.ip` a partir de la cabecera `X-Forwarded-For`, confiando en tantos saltos de proxy como indique `TRUST_PROXY`, contados desde el servidor hacia atrás.

La petición recorre un único proxy: navegador ──► proxy de Render ──► backend. El proxy de Render **añade** al final de `X-Forwarded-For` la IP de quien le conectó y conserva lo que ya traía la petición.

| Valor | `req.ip` | Riesgo |
|-------|----------|--------|
| `1` (elegido) | Última entrada de `X-Forwarded-For`, la que escribe Render: IP real del cliente. | No falsificable: lo que el cliente escriba en la cabecera queda antes de esa entrada y se ignora. |
| `2` | **Lo que el cliente escriba** en `X-Forwarded-For`. | Cualquiera puede rotar IPs falsas y saltarse el límite contra fuerza bruta. |
| `true` | Primera entrada de la cabecera. | Nunca usar: confía en cualquier cabecera. |

Con `1`, cada usuario tiene su propio límite. Solo comparten límite quienes salen a Internet por la misma IP pública, como los estudiantes de una misma red Wi-Fi.

Si en el futuro se vuelve a poner un proxy delante de Render (por ejemplo, un rewrite de Vercel), todas las peticiones llegarían desde las IP de salida de ese proxy y los usuarios compartirían el límite por IP. Antes de hacerlo, revisar este valor.

## Aiven: acceso desde Render

| Opción | Configuración en Aiven (*Allowed IP addresses*) | Contrapartida |
|--------|------------------------------------------------|---------------|
| Rangos de salida de Render (recomendada) | Servicio en Render > *Connect* > *Outbound*: copiar los rangos y añadirlos en Aiven. | Más restrictiva, pero esos rangos los comparten todos los servicios de Render de la región. Si Render los cambia, hay que actualizarlos. |
| Abierta (`0.0.0.0/0`) | Dejar el valor por defecto. | Sin mantenimiento; la base queda expuesta a Internet y solo la protegen la contraseña y TLS. |

Las IP fijas dedicadas solo existen en planes de pago de Render.

## Limitaciones del plan gratuito

- El servicio se **suspende tras 15 minutos sin tráfico**. La primera petición después tarda alrededor de un minuto en responder; si falla, recargar.
- Render puede reiniciar el servicio en cualquier momento. El backend no guarda archivos locales, así que no se pierde información.
- Los límites de peticiones (intentos de autenticación y 6 generaciones con IA por hora y usuario, contadas aparte para planes y rutinas) viven en la memoria del proceso: se reinician cuando el servicio se suspende o se reinicia.
- La región (`virginia`) no se puede cambiar después de crear el servicio. Si el servicio de Aiven está en otra región, la latencia aumenta.

## Lista de verificación

- [ ] `backend/db/schema.sql` y todas las migraciones, incluida la 005 (obligatoria aunque no se use el correo), aplicadas en Aiven.
- [ ] Servicio `nutri-backend` en estado *Live* en Render.
- [ ] Secret file `aiven-ca.pem` subido.
- [ ] `APP_URL` igual al dominio de Vercel (esquema y host, sin barra final).
- [ ] `VITE_API_URL` definida en Vercel con la URL de Render y frontend redesplegado después.
- [ ] `https://<servicio>.onrender.com/api/health` responde `{"status":"ok"}`.
- [ ] Registro e inicio de sesión funcionan desde el dominio de Vercel, sin errores de CORS en la consola.
- [ ] Ninguna clave secreta configurada en Vercel.
