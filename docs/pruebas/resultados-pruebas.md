# Resultados de pruebas de aceptación — NutriVida (producción)

- **Fecha de ejecución:** 2026-12-09
- **Frontend:** https://nutri-application.vercel.app
- **Backend:** https://nutri-backend-jvie.onrender.com
- **Navegador:** Google Chrome 158 (Windows 11), controlado con Chrome DevTools MCP. Las pruebas móviles se emularon a 390×844 (DPR 3, táctil).
- **Cuentas de prueba (contraseñas fuera de este documento):**
  - Cuenta A: `qa.a.202612091557@example.com`, con perfil completo. Se conserva como cuenta de demostración.
  - Cuenta B: `qa.b.202612091557@example.com`, para aislamiento, avisos de IMC y eliminación. Se eliminó.
  - Cuenta C: `qa.c.202612091557@example.com`, para registro y prerrequisitos del plan. Se eliminó.
  - Correo inexistente para la prueba de bloqueo: `qa.lock.202612091557@example.com`. Nunca se registró.
- **Generaciones con IA usadas:** 4 de un máximo de 5: plan #1, plan #2, rutina #3 y rutina #4.
- **Evidencias:** `docs/pruebas/evidencias/<caso>-<slug>.png`. Se conserva una captura por historia de usuario y una por hallazgo. Los casos marcados con "—" se verificaron, pero su captura no se conservó.

Convenciones: ✅ comportamiento observado conforme · ❌ no conforme · ⚠️ conforme con observaciones o discrepancia menor · Omitido = no ejecutado (se indica el motivo).

## 0. Disponibilidad

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 0.1 | — | GET `/health` del backend | Responde que el servicio está activo | `{"status":"ok"}` | ✅ | — |

## 1. Registro

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 1.1 | HU-01 | Registrar con un correo inválido | Mensaje de validación y no se envía la solicitud | "Ingresa un correo electrónico válido." No hubo solicitud de registro | ✅ | — |
| 1.2 | HU-01 | Registrar con la contraseña corta `Ab1!xyz` (7 caracteres) | Rechazo por longitud mínima | "La contraseña debe tener mínimo 9 caracteres, un número y un carácter especial." La aplicación exige 9 caracteres; HU-01 indica 8 | ⚠️ | 01-2-contrasena-corta.png |
| 1.3 | HU-01 | Registrar sin aceptar los términos | Bloqueo con un mensaje | "Debes aceptar los términos y la autorización de tratamiento de datos para crear tu cuenta." | ✅ | — |
| 1.4 | HU-01 | Dejar vacíos la fecha de nacimiento y el sexo | Mensajes por campo | "Ingresa tu fecha de nacimiento." y "Selecciona tu sexo." | ✅ | — |
| 1.5 | HU-01 | Fecha de nacimiento 2020-01-01 (menor de 13 años) | Rechazo por edad | "Debes tener entre 13 y 120 años." | ✅ | — |
| 1.6 | HU-01 | Registro válido (cuenta C) | Cuenta creada y redirección a la configuración inicial | "Tu cuenta fue creada" y redirección a `/diagnostico` ("0 de 3 completos"). POST `/api/auth/register` 201 y PUT `/api/profile` 200 | ✅ | 01-6-registro-redirige-configuracion.png |
| 1.7 | HU-01 | Registrar el correo existente en mayúsculas | Rechazo por duplicado sin distinguir mayúsculas | 409, "No pudimos crear tu cuenta / Ya existe una cuenta con ese correo." | ✅ | — |

## 2. Inicio de sesión y sesión

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 2.1 | HU-02 | Iniciar sesión con una contraseña incorrecta | Mensaje genérico | 401, "Correo o contraseña incorrectos." | ✅ | 02-1-contrasena-incorrecta.png |
| 2.2 | HU-02 | Iniciar sesión con un correo inexistente | El mismo mensaje genérico, sin revelar si el correo existe | 401, "Correo o contraseña incorrectos." | ✅ | — |
| 2.3 | HU-02 | Iniciar sesión sin la configuración completa | Redirección a la configuración inicial | Redirección a `/diagnostico` | ✅ | — |
| 2.4 | HU-02 | Iniciar sesión sin "Recordarme" | El token solo vive en la sesión del navegador | `nutrivida:access_token` en sessionStorage. localStorage solo contiene `nutrivida:schema_version` | ✅ | — |
| 2.5 | HU-02 | Iniciar sesión con "Recordarme" | La sesión persiste | El token está solo en localStorage. El cierre real del navegador no se automatizó | ✅ | — |
| 2.6 | HU-02 | Abrir `/plan` sin sesión | Redirección al login | Redirección a `/login` | ✅ | 02-6-plan-sin-sesion.png |
| 2.7 | HU-03 | Cerrar sesión y pulsar "Atrás" | No se muestran datos privados | Al volver a `/despensa` se redirige a `/login`. El almacenamiento queda limpio | ✅ | — |

## 3. Perfil

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 3.1 | HU-05 | Editar el nombre y la fecha de nacimiento, y recargar | Cambios guardados y persistentes | "Perfil actualizado". El nombre "QA Cuenta A Editada" y la fecha 1995-05-20 persisten tras recargar | ✅ | 03-perfil-editado.png |

## 4. Configuración inicial (diagnóstico)

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 4.1 | HU-07 | Registrar Maní (alergia severa), Lactosa (intolerancia moderada) y Diabetes tipo 2 | Las condiciones se listan con su tipo y severidad | Se listan las tres. La severidad es obligatoria ("Indica qué tan severa es") | ✅ | 04-1-condiciones.png |
| 4.2 | HU-07 | Eliminar Lactosa y volver a agregarla | Se elimina y se vuelve a agregar | Funciona. La eliminación no pide confirmación | ✅ | — |
| 4.3 | HU-07 | Cuenta B: marcar "No tengo ninguna condición" y pulsar "Guardar y continuar" | Guarda y avanza al paso 2 | El primer clic guarda (1 de 3) pero se queda en el paso 1. El segundo clic avanza | ⚠️ | 04-3-sin-condiciones-b.png |
| 4.4 | HU-08 | Dejar el peso vacío | Validación | "Ingresa un peso entre 30 y 300 kg, con máximo un decimal" | ✅ | — |
| 4.5 | HU-08 | Ver el IMC calculado | IMC con su clasificación y una aclaración | IMC 25,0 "Sobrepeso", referencia de la OMS y "Este valor es solo una referencia y no constituye un diagnóstico." | ✅ | 04-5-imc.png |
| 4.6 | HU-09 | Elegir el objetivo "Mantenerme" | No pide peso objetivo | No se muestra el campo de peso objetivo | ✅ | — |
| 4.7 | HU-09 | Elegir "Bajar de peso" sin peso objetivo y luego con 62 kg | El peso objetivo es obligatorio y la fecha es opcional | "Ingresa un peso objetivo entre 30 y 300 kg". Con 62 kg se guarda sin fecha | ✅ | — |
| 4.8 | HU-07/08/09 | Completar el asistente | Confirmación de diagnóstico completo | "¡Tu diagnóstico está completo!" | ✅ | 04-8-asistente-completo.png |
| 4.9 | HU-09 | Cambiar de objetivo con uno activo | Pregunta qué pasó con el anterior y deja un solo objetivo activo | Diálogo "¿Qué pasó con tu objetivo anterior?" con Lo cumplí / Lo dejé / Cancelar. Queda activo solo Bajar de peso (62 kg); los anteriores quedan "Cumplido" y "Dejado" | ✅ | 04-9-dialogo-objetivo-anterior.png |
| 4.10 | HU-02 | Iniciar sesión con la configuración completa (cuenta A) | Entra directo al plan | Redirección a `/plan` | ✅ | — |

## 5. Despensa

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 5.1 | HU-10 | Agregar alimentos de varias categorías | Se agrupan por categoría | Se agrupan en Proteínas, Carbohidratos, Lácteos y Grasas | ✅ | 05-1-2-despensa-categorias.png |
| 5.2 | HU-10 | Agregar "Sal" con la categoría por defecto | Queda en "Otros" | Queda en "Otros". El selector inicia en "Otros" | ✅ | 05-1-2-despensa-categorias.png |
| 5.3 | HU-10 | Editar Arroz a 2 kg | Se actualiza la cantidad | PUT 200, se muestra 2 kg | ✅ | — |
| 5.4 | HU-10 | Eliminar Sal | El elemento desaparece | DELETE 204. No pide confirmación | ✅ | — |

## 6. Prerrequisitos del plan

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 6.1 | HU-11 | Cuenta C sin medición ni objetivo: generar un plan | Bloqueo con indicación de los datos faltantes, sin llamar a la IA | POST `/api/meal-plans/generate` 409, "Completa estos datos para generar tu plan: Registra al menos una medición. Define un objetivo activo." con enlaces a Diagnóstico | ✅ | 06-prerrequisitos-c.png |

## 7. Plan de alimentación con IA

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 7.1 | HU-11 | Generar el plan #1 | Indicador de progreso; respuesta en unos 15–40 s | "Estamos generando tu plan con IA… Puede tardar hasta un minuto." La respuesta tardó unos 50 s (21:13:58 → 21:14:48) | ⚠️ | 07-1-generando.png |
| 7.2 | HU-11 | Revisar la estructura del plan | 7 días con desayuno, almuerzo, refrigerios y cena, con kcal | 7 días, cada uno con 1 desayuno, 1 almuerzo, 2 meriendas y 1 cena, todos con kcal. La interfaz dice "Merienda" en lugar de "Refrigerio" | ✅ | 07-2-plan-generado.png |
| 7.3 | HU-11/07 | Buscar alérgenos e intolerancias en los planes #1 y #2 | Sin maní ni lácteos | Ninguna coincidencia de maní, cacahuate, leche, queso, yogur, mantequilla, crema de leche, kumis, arequipe, lácteo ni suero | ✅ | 07-2-plan-generado.png |
| 7.4 | HU-11/10 | Uso de la despensa | El plan usa los alimentos disponibles | Arroz (10 menciones), huevo (13), arepa/maíz (6) y pollo (11) | ✅ | 07-2-plan-generado.png |
| 7.5 | HU-17 | Aviso legal | Se muestra un descargo de responsabilidad | "Esta información es orientativa y no reemplaza la valoración de un profesional de la salud." | ✅ | 07-2-plan-generado.png |
| 7.6 | HU-11 | Recargar la página | Se muestra el mismo plan sin regenerar | Solo GET `/api/meal-plans`, sin llamada a generate | ✅ | — |
| 7.7 | HU-12 | Generar el plan #2 | Pide confirmación de reemplazo y el anterior pasa al historial en solo lectura | Diálogo "¿Quieres reemplazar tu plan actual?". El plan anterior aparece en "Historial de planes" con Ver/Ocultar plan y sin edición | ✅ | 07-7-historial-solo-lectura.png |
| 7.8 | HU-11 | Eliminar Pollo de la despensa y recargar | El plan vigente no cambia | El plan es idéntico tras recarga completa (hash 2140890184, longitud 3585) | ✅ | — |

## 8. Rutina de ejercicio con IA

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 8.1 | HU-13 | Generar la rutina #3 | Rutina semanal generada | "Generada con IA", nivel intermedio, 7 días (días 4 y 7 de descanso) | ✅ | 08-1-2-rutina.png |
| 8.2 | HU-13 | Revisar los ejercicios | Cada ejercicio con series × repeticiones o duración | Cumple | ✅ | 08-1-2-rutina.png |
| 8.3 | HU-13/07 | Agregar "Lesión de rodilla" y regenerar (rutina #4) | La rutina se adapta a la lesión | Nivel principiante, solo ejercicios sentado o acostado, sin saltos, sentadillas ni zancadas (la rutina anterior sí tenía sentadillas y zancadas). La regeneración no pidió confirmación de reemplazo, a diferencia del plan | ✅ | 08-3-rutina-lesion-rodilla.png |
| 8.4 | HU-13/17 | Recargar y revisar el aviso legal | Se conserva la rutina y hay un descargo de responsabilidad | Solo GET `/api/routine`; el descargo está presente | ✅ | — |

## 9. Límite de generaciones con IA

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 9.1 | HU-11 | Superar 6 generaciones por hora | Bloqueo con 429 | No se ejecutó por costo; el límite de la prueba era 5 generaciones | Omitido | — |

## 10. Progreso

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 10.1 | HU-14 | Abrir el formulario de nueva medición | Estatura precargada | Estatura 165 precargada. El formulario difiere del inicial: tiene campo de fecha y un select en lugar de radios | ✅ | — |
| 10.2 | HU-14 | Registrar 67 kg | Aparece primero en el historial | 67 kg aparece primero | ✅ | 10-2-3-progreso-grafica.png |
| 10.3 | HU-14 | Ver la gráfica | Línea de peso con la meta | Gráfica SVG con la etiqueta "meta", eje 62,0/65,0/68,0 y la leyenda "Línea punteada: peso objetivo (62 kg)" | ✅ | 10-2-3-progreso-grafica.png |

## 11. Avisos de salud

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 11.1 | HU-17 | Avisos de la cuenta A (diabetes y alergia severa) | Avisos específicos que recomiendan consultar a un profesional | Diabetes: aviso genérico ("Registraste una condición médica… un profesional de la salud puede orientarte") que no nombra la diabetes. Alergia severa a Maní: "…revisa siempre las etiquetas de los alimentos", sin recomendar un profesional | ❌ | 11-1-avisos-a.png |
| 11.2 | HU-17 | Cuenta B con IMC alto | Aviso de IMC alto | "Tu IMC registrado (34,9) está por encima del rango… un profesional de la salud puede orientarte." | ✅ | — |
| 11.3 | HU-17 | Cuenta B con IMC bajo | Aviso de IMC bajo | Aviso de "IMC (15,6) por debajo" del rango | ✅ | — |
| 11.4 | HU-17 | Peso objetivo con IMC bajo | Aviso sobre el objetivo | "…peso objetivo… IMC de 16,6, por debajo…" (se requirió una medición de 60 kg para poder fijar el objetivo) | ✅ | — |
| 11.5 | HU-17 | Marcar un aviso como leído | El contador baja | De 2 a 1. PATCH `/api/warnings/3/read` 200 | ✅ | 11-5-contador-leidos.png |
| 11.6 | HU-17 | Cambio rápido de peso | Aviso de cambio brusco | No verificable en una sola sesión porque requiere días entre mediciones. Los cambios 80→95→45 kg el mismo día no generaron este aviso | Omitido | — |

## 12. Aislamiento y seguridad

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 12.1 | HU-02 | Cuenta B: revisar despensa, plan y condiciones | No ve datos de A | Despensa vacía, sin plan y sin condiciones. Todas las llamadas van al backend de Render; los preflight CORS responden 204 con `Access-Control-Allow-Origin: https://nutri-application.vercel.app`; sin errores CORS en consola | ✅ | 12-1-aislamiento-despensa-b.png |
| 12.2 | HU-02 | 15 inicios de sesión fallidos consecutivos con `qa.lock.202612091557@example.com` | Bloqueo (429) tras 10 intentos | Los 15 intentos devolvieron 401 `INVALID_CREDENTIALS`. Nunca hubo 429 ni el mensaje de demasiados intentos | ❌ | 12-2-sin-bloqueo-15-intentos.png |
| 12.3 | — | IDOR directo: PUT `/api/pantry/1` con el token de B | 404/403 | No se ejecutó: la herramienta de pruebas lo bloqueó por permisos. El aislamiento solo se verificó desde la interfaz (12.1) | Omitido | — |

## 13. Eliminación de cuenta

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 13.1 | HU-04 | Eliminar la cuenta B con una contraseña incorrecta | Rechazo; la cuenta se conserva | El diálogo exige contraseña y una casilla de confirmación. 401, "La contraseña no es correcta." La cuenta no se eliminó | ✅ | 13-1-eliminar-contrasena-incorrecta.png |
| 13.2 | HU-04 | Eliminar con la contraseña correcta | Cuenta eliminada y sesión cerrada | Redirección a `/login` con el almacenamiento limpio | ✅ | 13-2-cuenta-b-eliminada.png |
| 13.3 | HU-04 | Iniciar sesión como B | Falla | 401 genérico | ✅ | — |
| 13.4 | HU-04 | Registrar de nuevo el correo de B | Se crea una cuenta nueva y vacía | Registro exitoso y cuenta nueva ("0 de 3"). Se eliminó de nuevo y su inicio de sesión volvió a fallar | ✅ | — |
| 13.5 | HU-04 | Eliminar la cuenta C e iniciar sesión | Falla | La cuenta se eliminó y el inicio de sesión falla | ✅ | — |

## 14. Diseño adaptable (390×844)

| Caso | HU | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| 14.1 | — | Login en móvil | Sin desbordamiento horizontal | scrollWidth 390, sin elementos desbordados | ✅ | — |
| 14.2 | — | Plan en móvil | Sin desbordamiento; navegación usable | scrollWidth 390. La barra inferior "Navegación móvil" muestra 7 botones que caben | ✅ | 14-2-movil-plan.png |
| 14.3 | — | Despensa en móvil | Sin desbordamiento | scrollWidth 390, sin recortes | ✅ | — |

## Hallazgos

### H1 (❌, caso 12.2): no se aplica el bloqueo tras intentos fallidos de inicio de sesión
- **Pasos:** en `/login`, enviar 15 veces seguidas el correo `qa.lock.202612091557@example.com` con una contraseña incorrecta.
- **Esperado:** después de 10 intentos en 15 minutos, una respuesta 429 con `Retry-After` y el mensaje de demasiados intentos (`AUTH_ATTEMPT_LIMIT` en `backend/src/features/auth/attemptLimit.ts`).
- **Observado:** los 15 intentos respondieron 401 `INVALID_CREDENTIALS`. Ninguno devolvió 429.
- **Causa probable:** el contador por cuenta usaba como clave la IP y el correo. En Render, con `TRUST_PROXY=1`, `req.ip` puede ser la IP del nodo de Cloudflare, que cambia entre solicitudes, por lo que el contador se reiniciaba.

### H2 (❌, caso 11.1): avisos de condiciones sin recomendación profesional específica
- **Pasos:** cuenta con Diabetes tipo 2 (en tratamiento) y alergia severa a Maní; abrir "Avisos".
- **Esperado (HU-17):** avisos que recomiendan acudir a un profesional cuando aplica.
- **Observado:** el aviso de diabetes es genérico ("Registraste una condición médica…") y no nombra la condición. El aviso de alergia severa recomienda revisar etiquetas, pero no consultar a un profesional.

### H3 (⚠️, caso 1.2): la regla de contraseña no coincide con la HU
- **Observado:** la aplicación exige al menos 9 caracteres, un número y un carácter especial.
- **HU-01:** indica un mínimo de 8 caracteres. Hay que alinear el documento o el código.

### H4 (⚠️, caso 4.3): "No tengo ninguna condición" requiere dos clics
- **Pasos:** cuenta nueva, paso 1, marcar la casilla y pulsar "Guardar y continuar".
- **Observado:** el primer clic guarda (el contador pasa a "1 de 3") pero no avanza. El segundo clic avanza, con el mensaje "Guardamos que no tienes condiciones para registrar".
- **Esperado:** avanzar al paso 2 con un solo clic.

### H5 (⚠️, caso 7.1): el tiempo de generación supera el rango esperado
- **Observado:** unos 50 s entre la solicitud y la respuesta de POST `/api/meal-plans/generate`. El mensaje de la interfaz ("Puede tardar hasta un minuto") lo cubre.

### Observaciones menores (no afectan el estado de los casos)
- `/plan` muestra "Meta diaria 1.800 kcal" mientras que el plan generado indica 1.660 kcal/día.
- La sección de preferencias del perfil se titula "Alertas y recomendaciones · HU-06" (referencia de HU incorrecta) y ofrece "Alertas de vencimiento", aunque la despensa no registra fechas de vencimiento.
- `/perfil` es accesible antes de completar la configuración inicial.
- Se puede agregar Maní a la despensa sin aviso, aunque el usuario tenga una alergia severa registrada.
- Regenerar la rutina no pide confirmación de reemplazo, a diferencia del plan de alimentación.
- En el paso 3 del asistente de la cuenta B apareció por un instante "Primero registra tu medición base" justo después de guardarla.
- La eliminación de condiciones y de alimentos de la despensa no pide confirmación.
- La consola solo mostró los errores de recurso esperados (401/409). No hubo errores de JavaScript ni de CORS. Las solicitudes a `gc.kis.v2.scr.kaspersky-labs.com` provienen del antivirus del equipo de pruebas y no de la aplicación.

## Correcciones posteriores

Después de esta ejecución se corrigieron los hallazgos H1 a H4. Las correcciones tienen pruebas automatizadas y falta repetir los casos en producción.

| Hallazgo | Corrección |
|---|---|
| H1 | El contador de intentos por cuenta usa solo el correo, sin importar la IP de origen. El límite por IP se mantiene. |
| H2 | Cada aviso de condición nombra la condición y recomienda consultar a un profesional de la salud. Las enfermedades generan un aviso por condición. Los avisos ya guardados conservan el texto anterior hasta que se vuelve a guardar la condición. |
| H3 | La contraseña exige mínimo 8 caracteres, como indica HU-01. |
| H4 | "Guardar y continuar" usa el dato confirmado por el servidor y avanza con un solo clic. El botón se desactiva mientras se guarda. |

H5 no requiere cambios: el mensaje de la interfaz cubre el tiempo observado.

## Resumen

| Estado | Cantidad |
|---|---|
| ✅ Conforme | 56 |
| ❌ No conforme | 2 |
| ⚠️ Con observaciones | 3 |
| Omitido | 3 |
| **Total de casos** | **64** |

## Cuenta de demostración

- **Correo:** `qa.a.202612091557@example.com` (la contraseña se entrega por un canal aparte).
- **Nombre en el perfil:** "Cuenta de demostración".
- **Estado final, verificado el 2026-12-09:**
  - Configuración inicial completa (3 de 3).
  - Condiciones: alergia severa a Maní, intolerancia moderada a la lactosa y Diabetes tipo 2. La condición "Lesión de rodilla" usada en la prueba 8.3 se eliminó.
  - Objetivo activo: bajar de peso a 62 kg.
  - Despensa: Arroz, Harina de maíz, Huevos, Leche y Maní.
  - Plan de alimentación vigente, más un plan anterior en el historial.
  - Rutina vigente. Se generó cuando la lesión de rodilla estaba registrada, por eso es de nivel principiante y sin impacto en rodillas.
  - La sesión quedó cerrada.
- Esta cuenta se conservó a petición del usuario. Las cuentas B y C se eliminaron.
