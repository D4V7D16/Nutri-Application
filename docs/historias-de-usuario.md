# Historias de usuario

Plataforma web de acompañamiento en alimentación, actividad física y seguimiento de hábitos saludables.

**Fuente:** Documento de formulación del proyecto (Actividad 2), secciones 4.1 y 5 (EDT).
**Actor principal:** usuario adulto que busca orientación sobre alimentación y ejercicio.
**Formato:** Como *rol*, quiero *acción*, para *beneficio*. Cada historia incluye criterios de aceptación, prioridad (MoSCoW) y pantalla asociada.

> La plataforma orienta; no diagnostica. Toda recomendación generada por IA se muestra con el aviso: *"Esta información es orientativa y no reemplaza la valoración de un profesional de la salud."*

---

## Épica 1. Acceso a la plataforma (EDT 1.4)

### HU-01. Registro de cuenta
**Como** visitante, **quiero** crear una cuenta con mi nombre, correo y contraseña, **para** acceder a la plataforma y guardar mi información.

**Criterios de aceptación**
- El correo es obligatorio, debe tener un formato válido y no puede estar registrado (sin distinguir mayúsculas).
- La contraseña tiene mínimo 8 caracteres.
- En el mismo formulario se diligencian los datos personales (HU-05).
- El registro solo se completa si el usuario acepta los términos y la autorización de tratamiento de datos sensibles (Ley 1581 de 2012).
- Se guarda la fecha y la versión de los términos aceptados.

**Prioridad:** Must · **Pantalla:** Registro

### HU-02. Inicio de sesión
**Como** usuario registrado, **quiero** iniciar sesión con mi correo y contraseña, **para** acceder a mi información.

**Criterios de aceptación**
- Si las credenciales no son válidas, se muestra un mensaje genérico ("Correo o contraseña incorrectos"), sin indicar cuál de los dos falló.
- Si el usuario aún no completó la configuración inicial (HU-06 a HU-08), se redirige a ella.
- Si ya la completó, se redirige al panel principal.

**Prioridad:** Must · **Pantalla:** Inicio de sesión

### HU-03. Cierre de sesión
**Como** usuario, **quiero** cerrar sesión, **para** proteger mi información en dispositivos compartidos.

**Criterios de aceptación**
- Al cerrar sesión, ninguna pantalla privada es accesible sin volver a iniciar sesión.

**Prioridad:** Must · **Pantalla:** Menú principal

### HU-04. Eliminación de cuenta
**Como** usuario, **quiero** eliminar mi cuenta y todos mis datos, **para** ejercer mi derecho de supresión.

**Criterios de aceptación**
- Se pide confirmación explícita antes de eliminar.
- Se eliminan el usuario y toda su información asociada (perfil, mediciones, objetivos, despensa, planes, rutinas y advertencias).

**Prioridad:** Must · **Pantalla:** Configuración de cuenta

---

## Épica 2. Perfil y diagnóstico inicial (EDT 1.4.3, 1.5)

Los datos personales (HU-05) se diligencian en el registro. Las historias HU-06 a HU-08 forman la configuración inicial: un asistente de 3 pasos que el usuario completa después de registrarse y al que puede volver para actualizar sus condiciones de salud o su objetivo.

### HU-05. Datos personales
**Como** usuario, **quiero** registrar mi fecha de nacimiento y mi sexo, **para** que las recomendaciones se ajusten a mis características.

**Criterios de aceptación**
- Ambos campos son obligatorios y se piden en el formulario de registro.
- La edad se calcula a partir de la fecha de nacimiento; no se pide por separado.
- El usuario puede editar estos datos después desde la configuración de cuenta.

**Prioridad:** Must · **Pantalla:** Registro / Configuración de cuenta

### HU-06. Condiciones de salud
**Como** usuario, **quiero** registrar mis alergias, intolerancias, enfermedades y restricciones alimentarias, **para** que los planes no incluyan alimentos ni ejercicios que me afecten.

**Criterios de aceptación**
- Se pueden registrar varias condiciones, cada una con su tipo y una descripción.
- El usuario puede indicar que no tiene ninguna y continuar.
- Se pueden agregar o eliminar condiciones después, volviendo a la configuración inicial.

**Prioridad:** Must · **Pantalla:** Configuración inicial, paso 1

### HU-07. Test inicial (medición base)
**Como** usuario, **quiero** registrar mi peso, estatura y nivel de actividad física, **para** establecer mi punto de partida.

**Criterios de aceptación**
- Peso (kg), estatura (cm) y nivel de actividad son obligatorios.
- Al guardar, se muestra el IMC como valor de referencia, con el aviso de que no es un diagnóstico.
- Esta medición queda como la primera del historial de progreso.

**Prioridad:** Must · **Pantalla:** Configuración inicial, paso 2

### HU-08. Objetivo personal (meta)
**Como** usuario, **quiero** definir mi objetivo (bajar de peso, mantenerme o ganar masa muscular), **para** que los planes se orienten a esa meta.

**Criterios de aceptación**
- El tipo de objetivo es obligatorio.
- El peso objetivo se pide solo si el objetivo es bajar de peso o ganar masa muscular.
- La fecha objetivo es opcional.
- Solo puede haber un objetivo activo. Al crear uno nuevo, el anterior queda como abandonado o cumplido, según elija el usuario.
- El usuario puede cambiar su objetivo después, volviendo a la configuración inicial.

**Prioridad:** Must · **Pantalla:** Configuración inicial, paso 3

---

## Épica 3. Despensa (EDT 1.6)

### HU-09. Registro de alimentos disponibles
**Como** usuario, **quiero** registrar los alimentos que tengo en mi despensa con su cantidad, **para** que el plan de alimentación use lo que tengo disponible.

**Criterios de aceptación**
- Cada alimento tiene nombre, cantidad, unidad (g, kg, ml, l o unidades) y categoría.
- La categoría es opcional; si no se elige, queda como "Otros".

**Prioridad:** Must · **Pantalla:** Despensa

### HU-10. Gestión de la despensa
**Como** usuario, **quiero** editar la cantidad de un alimento o eliminarlo, **para** mantener mi despensa actualizada.

**Criterios de aceptación**
- Los alimentos se muestran agrupados por categoría.
- Eliminar un alimento no afecta los planes ya generados.

**Prioridad:** Must · **Pantalla:** Despensa

---

## Épica 4. Planes personalizados con IA (EDT 1.7, 1.8)

### HU-11. Generación del plan de alimentación
**Como** usuario, **quiero** generar un plan de alimentación semanal, **para** saber qué comer según mi objetivo y lo que tengo disponible.

**Criterios de aceptación**
- Solo se puede generar si el usuario tiene perfil, al menos una medición y un objetivo activo. Si falta alguno, se indica cuál.
- La IA considera: datos personales, última medición, objetivo activo, condiciones de salud y despensa.
- El plan nunca incluye alimentos asociados a las alergias o intolerancias registradas.
- El plan cubre 7 días; cada día tiene desayuno, almuerzo, cena y refrigerios, y cada comida muestra su descripción y las calorías estimadas.
- El plan se guarda tal como lo generó la IA; consultarlo después no lo vuelve a generar.
- Se muestra el aviso de que la información es orientativa.

**Prioridad:** Must · **Pantalla:** Plan de alimentación

### HU-12. Consulta del plan de alimentación
**Como** usuario, **quiero** consultar mi plan vigente y los anteriores, **para** seguirlo durante la semana y comparar.

**Criterios de aceptación**
- Por defecto se muestra el plan vigente, organizado por día.
- Los planes anteriores se pueden consultar en modo de solo lectura.

**Prioridad:** Should · **Pantalla:** Plan de alimentación

### HU-13. Generación de la rutina de ejercicio
**Como** usuario, **quiero** generar una rutina de ejercicio semanal, **para** complementar mi plan de alimentación según mi nivel.

**Criterios de aceptación**
- Aplican las mismas condiciones previas de HU-11.
- La IA considera: datos personales, nivel de actividad, objetivo activo y condiciones de salud.
- Cada ejercicio muestra series y repeticiones, o duración, según el tipo de ejercicio.
- La rutina se guarda tal como la generó la IA.
- Se muestra el aviso de que la información es orientativa.

**Prioridad:** Must · **Pantalla:** Rutina de ejercicio

### HU-14. Consulta de la rutina de ejercicio
**Como** usuario, **quiero** consultar mi rutina vigente organizada por día, **para** seguirla durante la semana.

**Criterios de aceptación**
- Por defecto se muestra la rutina vigente, organizada por día.

**Prioridad:** Must · **Pantalla:** Rutina de ejercicio

---

## Épica 5. Seguimiento del progreso (EDT 1.9)

### HU-15. Registro periódico de medición
**Como** usuario, **quiero** registrar mi peso y nivel de actividad periódicamente, **para** medir mi avance.

**Criterios de aceptación**
- Se usa el mismo formulario del test inicial (HU-07).
- La estatura se precarga con el último valor registrado.

**Prioridad:** Must · **Pantalla:** Panel principal

### HU-16. Visualización del progreso
**Como** usuario, **quiero** ver la evolución de mi peso en una gráfica y el historial de mediciones, **para** saber si me acerco a mi objetivo.

**Criterios de aceptación**
- La gráfica muestra el peso en el tiempo y, si existe, una línea con el peso objetivo.
- El historial lista las mediciones de la más reciente a la más antigua.

**Prioridad:** Must · **Pantalla:** Panel principal

---

## Épica 6. Advertencias y remisión a profesionales (EDT 1.9.4)

### HU-17. Advertencias
**Como** usuario, **quiero** recibir advertencias cuando mis datos indiquen una situación que requiere atención, **para** saber cuándo consultar a un profesional de la salud.

**Criterios de aceptación**
- Las advertencias se generan a partir de reglas definidas por el equipo (pendientes de definir).
- Cuando aplique, la advertencia indica explícitamente que se recomienda consultar a un profesional de la salud.
- El usuario ve cuántas advertencias no ha leído y puede marcarlas como leídas.

**Prioridad:** Must · **Pantalla:** Advertencias

---

## Mapa de pantallas

| Pantalla | Historias |
|---|---|
| Registro | HU-01, HU-05 |
| Inicio de sesión | HU-02 |
| Configuración inicial (asistente de 3 pasos) | HU-06, HU-07, HU-08 |
| Panel principal (index) | HU-15, HU-16 |
| Despensa | HU-09, HU-10 |
| Plan de alimentación | HU-11, HU-12 |
| Rutina de ejercicio | HU-13, HU-14 |
| Advertencias | HU-17 |
| Configuración de cuenta | HU-03, HU-04, HU-05 (edición) |

## Mapa de historias a entidades

El script de creación de las tablas está en [backend/db/schema.sql](../backend/db/schema.sql).

| Entidad | Historias |
|---|---|
| `users` | HU-01, HU-02, HU-04 |
| `profiles` | HU-05 |
| `health_conditions` | HU-06, HU-11, HU-13 |
| `health_setups` | HU-06 |
| `measurements` | HU-07, HU-15, HU-16 |
| `goals` | HU-08, HU-11, HU-13, HU-16 |
| `pantry_items` | HU-09, HU-10, HU-11 |
| `meal_plans`, `meal_plan_items` | HU-11, HU-12 |
| `routines`, `routine_exercises` | HU-13, HU-14 |
| `warnings` | HU-17 |

## Decisiones pendientes

1. **Reglas de las advertencias:** qué valores o cambios generan una advertencia (HU-17).
2. **Edad mínima:** si la plataforma se limita a mayores de 18 años. Los datos de menores de edad tienen restricciones adicionales en la Ley 1581 de 2012.
3. **Frecuencia de medición:** si se sugiere un intervalo (por ejemplo, semanal) o queda a criterio del usuario (HU-15).
