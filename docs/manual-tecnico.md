# MANUAL TÉCNICO
# PLATAFORMA NUTRIVIDA

Versión del sistema: 1.0  
**Fecha:** 30 de noviembre de 2026  
**Tipo de documento:** Manual técnico  
**Proyecto:** NutriVida – Plataforma de acompañamiento en alimentación, actividad física y hábitos saludables

---

# 1. INTRODUCCIÓN

NutriVida es una plataforma web desarrollada para apoyar a las personas en la organización de sus hábitos alimenticios, actividad física y seguimiento personal. El sistema permite registrar información del usuario, consultar sus condiciones de salud, establecer objetivos y acceder a herramientas que facilitan el seguimiento de su progreso.

La plataforma está diseñada para ofrecer una experiencia organizada y personalizada, utilizando la información registrada por cada usuario para presentar funcionalidades relacionadas con alimentación, ejercicio y bienestar.

Este manual describe los aspectos técnicos generales de NutriVida, incluyendo su arquitectura, tecnologías, estructura, instalación, configuración, funcionamiento y mantenimiento.

Su propósito es facilitar la comprensión del sistema a desarrolladores, personal técnico, evaluadores y personas encargadas de su instalación o administración.

## 1.1 Objetivo

Describir la estructura y funcionamiento técnico de NutriVida, proporcionando información que facilite la instalación, ejecución, mantenimiento y evolución de la aplicación.

## 1.2 Alcance

Este documento comprende:

- Descripción general de la plataforma.
- Arquitectura del sistema.
- Tecnologías utilizadas.
- Organización del proyecto.
- Instalación y configuración.
- Funcionamiento de los módulos.
- Administración de la información.
- Seguridad.
- Pruebas.
- Despliegue.
- Mantenimiento.
- Limitaciones actuales.

## 1.3 Público objetivo

Este manual está dirigido a:

- Desarrolladores de software.
- Personal de soporte técnico.
- Evaluadores del sistema.
- Administradores de la plataforma.
- Personas encargadas de instalar o mantener la aplicación.

---

# 2. DESCRIPCIÓN GENERAL DEL SISTEMA

NutriVida es una aplicación web que permite al usuario gestionar información relacionada con sus hábitos y objetivos personales.

La plataforma reúne diferentes funcionalidades en un mismo entorno, permitiendo que el usuario registre información, consulte recomendaciones y realice seguimiento a sus actividades.

## 2.1 Funcionalidades principales

El sistema cuenta con los siguientes módulos:

| Módulo | Descripción |
|---|---|
| Autenticación | Permite el acceso y gestión de la sesión del usuario. |
| Perfil | Administra la información personal del usuario. |
| Diagnóstico | Permite registrar condiciones de salud, mediciones iniciales y objetivos. |
| Despensa | Permite registrar los alimentos disponibles. |
| Plan de alimentación | Presenta propuestas de alimentación organizadas. |
| Rutina | Permite consultar actividades físicas organizadas por días. |
| Progreso | Facilita el seguimiento de las mediciones registradas. |
| Alertas | Presenta advertencias o recomendaciones relacionadas con la información registrada. |

## 2.2 Flujo general de funcionamiento

El funcionamiento general de la plataforma se desarrolla mediante el siguiente proceso:

1. El usuario ingresa a la aplicación.
2. Registra o consulta su información personal.
3. Completa la información relacionada con su salud.
4. Registra sus mediciones corporales.
5. Define un objetivo personal.
6. Consulta las funcionalidades disponibles.
7. Registra sus avances.
8. El sistema presenta información y recomendaciones de acuerdo con los datos ingresados.

La información registrada permite que las funcionalidades de la plataforma tengan en cuenta las características y objetivos de cada usuario.

## 2.3 Consideraciones de uso

NutriVida es una herramienta de acompañamiento y orientación. La información presentada no constituye un diagnóstico médico ni reemplaza la consulta con un profesional de la salud.

---

# 3. ARQUITECTURA DEL SISTEMA

NutriVida está organizado en componentes que permiten separar la interfaz visual, el procesamiento de información y el almacenamiento de datos.

Esta organización facilita el mantenimiento y permite que cada componente pueda desarrollarse o modificarse de manera independiente.

## 3.1 Componentes principales

### Frontend

Es la parte visual de la aplicación.

Se encarga de:

- Mostrar las pantallas.
- Permitir la navegación.
- Recibir información del usuario.
- Presentar resultados.
- Mostrar mensajes y alertas.
- Gestionar la interacción con los diferentes módulos.

### Backend

Es el componente encargado del procesamiento de información.

Se encarga de:

- Recibir solicitudes.
- Validar los datos.
- Aplicar reglas de funcionamiento.
- Gestionar operaciones.
- Consultar y almacenar información.
- Controlar el acceso a los recursos.

### Base de datos

Es el componente encargado del almacenamiento organizado de la información.

Permite conservar los datos relacionados con los usuarios y sus registros, facilitando su consulta y actualización.

## 3.2 Diagrama general de arquitectura

La arquitectura general de NutriVida se representa de la siguiente manera:

**Usuario → Frontend → Backend → Base de datos**

El usuario interactúa con el frontend. Este componente permite realizar las solicitudes necesarias al backend, que procesa la información y consulta o modifica los datos almacenados en la base de datos.

Posteriormente, el backend devuelve los resultados para que sean presentados en la interfaz.

## 3.3 Estado actual de la arquitectura

Actualmente, el frontend cuenta con funcionalidades que operan utilizando almacenamiento local del navegador.

El backend dispone de una API para determinadas funcionalidades, pero la integración completa entre frontend y backend aún está pendiente.

Por esta razón, algunos procesos funcionan de manera independiente y utilizan datos locales o generadores de demostración.

---

# 4. TECNOLOGÍAS UTILIZADAS

NutriVida utiliza herramientas y tecnologías que permiten desarrollar, ejecutar y mantener una aplicación web moderna.

## 4.1 Tecnologías del frontend

| Tecnología | Función |
|---|---|
| React | Construcción de interfaces de usuario mediante componentes. |
| TypeScript | Organización del código y validación de tipos de datos. |
| React Router | Administración de la navegación entre pantallas. |
| Vite | Ejecución del entorno de desarrollo y construcción de la aplicación. |
| ESLint | Revisión del código y detección de posibles errores. |

### React

React permite construir la interfaz mediante componentes reutilizables. Esto facilita la organización de las pantallas y permite mantener una estructura más clara.

### TypeScript

TypeScript ayuda a definir los tipos de datos que maneja la aplicación, reduciendo errores relacionados con la información utilizada en el código.

### React Router

Permite navegar entre las diferentes secciones de la aplicación sin necesidad de recargar completamente la página.

### Vite

Es la herramienta utilizada para ejecutar el frontend durante el desarrollo y generar los archivos necesarios para su publicación.

## 4.2 Tecnologías del backend

| Tecnología | Función |
|---|---|
| Node.js | Permite ejecutar el código del servidor. |
| Express | Gestiona las solicitudes y rutas de la API. |
| MySQL | Almacena la información del sistema. |
| mysql2 | Permite la comunicación entre el backend y MySQL. |
| Zod | Valida la información recibida. |
| jose | Permite trabajar con tokens de autenticación. |
| TypeScript | Facilita la organización y revisión del código. |

## 4.3 Control de versiones

Git se utiliza para administrar los cambios realizados en el código.

Permite:

- Registrar modificaciones.
- Recuperar versiones anteriores.
- Trabajar en diferentes funcionalidades.
- Integrar cambios entre desarrolladores.
- Mantener un historial del proyecto.

---

# 5. ESTRUCTURA DEL PROYECTO

El proyecto NutriVida está organizado en carpetas que separan las responsabilidades del sistema.

## 5.1 Estructura general

El repositorio contiene principalmente las siguientes carpetas:

### Documentación

Contiene los documentos relacionados con el proyecto, incluyendo historias de usuario, manuales y demás información de apoyo.

### Frontend

Contiene la aplicación visual y sus funcionalidades.

### Backend

Contiene los servicios, rutas, validaciones y componentes encargados de procesar las solicitudes.

## 5.2 Organización del frontend

El frontend se encuentra organizado de la siguiente manera:

| Carpeta | Función |
|---|---|
| `app` | Configuración general de la aplicación. |
| `features` | Funcionalidades organizadas por módulos. |
| `shared` | Componentes y herramientas reutilizables. |
| `styles` | Estilos visuales generales. |

### Carpeta `app`

Contiene los elementos principales para iniciar y configurar la aplicación, incluyendo la navegación y la organización general de las pantallas.

### Carpeta `features`

Contiene las funcionalidades específicas de NutriVida.

Cada módulo tiene su propia organización de componentes, lógica, servicios y tipos de datos.

### Carpeta `shared`

Contiene recursos que pueden utilizar diferentes módulos, como componentes visuales, utilidades, configuración y mecanismos de almacenamiento.

### Carpeta `styles`

Contiene los estilos generales utilizados para mantener la apariencia visual de la aplicación.

## 5.3 Organización del backend

El backend está organizado por funcionalidades y componentes de responsabilidad específica.

| Carpeta | Función |
|---|---|
| `config` | Configuración del entorno. |
| `features` | Funcionalidades y módulos de la API. |
| `shared` | Elementos compartidos entre módulos. |
| `scripts` | Scripts de apoyo para tareas técnicas. |
| `db` | Estructura y modificaciones de la base de datos. |

Esta organización permite identificar fácilmente dónde se encuentra la lógica de cada funcionalidad y facilita la incorporación de nuevos módulos.

---

# 6. INSTALACIÓN DEL SISTEMA

Para ejecutar NutriVida en un entorno local es necesario contar con las herramientas requeridas y preparar los componentes de la aplicación.

## 6.1 Requisitos previos

Se requiere instalar:

- Node.js versión 24 o superior.
- npm.
- Git.
- MySQL 8.0.13 o superior, para las funcionalidades que utilizan el backend.

Se recomienda verificar las versiones instaladas antes de comenzar.

## 6.2 Obtener el proyecto

El código fuente debe descargarse desde el repositorio correspondiente.

Una vez obtenido, se debe ingresar a la carpeta principal del proyecto.

## 6.3 Instalación del frontend

Para instalar las dependencias del frontend:

```bash
cd frontend
npm install
```

Este proceso descarga las librerías necesarias para ejecutar la aplicación.

## 6.4 Ejecutar el frontend

Una vez instaladas las dependencias, ejecutar:

```bash
npm run dev
```

El sistema iniciará el servidor de desarrollo y mostrará la dirección local desde la cual se puede acceder a la aplicación.

Por defecto, la dirección utilizada es:

```text
http://localhost:5173
```

## 6.5 Instalación del backend

Ingresar a la carpeta del backend e instalar las dependencias:

```bash
cd backend
npm install
```

Antes de iniciar el servidor, es necesario realizar la configuración del entorno.

## 6.6 Configuración de la base de datos

La base de datos debe estar disponible para el backend.

El proyecto incluye un archivo SQL que contiene la estructura inicial necesaria para crear las tablas del sistema.

Para una instalación nueva se debe utilizar el archivo:

```text
backend/db/schema.sql
```

Este archivo permite preparar la base de datos con la estructura requerida por la aplicación.

En bases de datos existentes, se deben revisar las migraciones disponibles para determinar cuáles deben aplicarse.

---

# 7. CONFIGURACIÓN DEL ENTORNO

La configuración permite establecer los valores necesarios para que el backend pueda ejecutarse correctamente.

## 7.1 Archivo de configuración

El backend utiliza un archivo de variables de entorno para definir parámetros de conexión y funcionamiento.

Este archivo debe prepararse a partir del ejemplo disponible en el proyecto.

## 7.2 Variables principales

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Dirección de conexión a la base de datos. |
| `JWT_SECRET` | Clave utilizada para la autenticación mediante tokens. |
| `PORT` | Puerto en el que se ejecuta el backend. |
| `NODE_ENV` | Identifica el entorno de ejecución. |
| `DATABASE_CA_PATH` | Ruta del certificado de seguridad de la base de datos, cuando se requiere. |
| `APP_TIMEZONE` | Zona horaria utilizada para determinadas validaciones de fechas. |

## 7.3 Configuración de la base de datos

La variable `DATABASE_URL` permite indicar los datos necesarios para conectarse a MySQL.

La configuración debe incluir la información correspondiente al servidor, usuario, contraseña, puerto y base de datos.

## 7.4 Configuración de seguridad

El backend utiliza una clave secreta para firmar los tokens de autenticación.

Esta clave debe ser segura y no debe compartirse ni almacenarse directamente dentro del código fuente.

En ambientes de producción deben utilizarse valores diferentes a los empleados durante el desarrollo.

---

# 8. FUNCIONAMIENTO DEL BACKEND

El backend recibe las solicitudes realizadas por la aplicación y se encarga de procesarlas.

Su estructura permite separar las tareas de recepción de solicitudes, validación, procesamiento y acceso a los datos.

## 8.1 Procesamiento de solicitudes

Cuando el backend recibe una solicitud:

1. Identifica la ruta solicitada.
2. Verifica la información recibida.
3. Valida los datos.
4. Ejecuta la lógica correspondiente.
5. Consulta o modifica la base de datos.
6. Devuelve una respuesta al solicitante.

## 8.2 Organización de las funcionalidades

Las funcionalidades del backend se encuentran organizadas en módulos.

Entre los módulos actualmente desarrollados se encuentran:

- Condiciones de salud.
- Mediciones.
- Objetivos.
- Estado de configuración inicial.
- Alertas.
- Rutinas de ejercicio.

Cada módulo se encarga de procesar la información correspondiente a su funcionalidad.

## 8.3 Validación de información

El sistema verifica que los datos ingresados cumplan las condiciones establecidas.

Por ejemplo:

- Que los valores numéricos se encuentren dentro de los rangos permitidos.
- Que las fechas tengan un formato válido.
- Que los campos obligatorios estén completos.
- Que los datos correspondan al tipo de información solicitado.

Estas validaciones ayudan a evitar errores y mantener la consistencia de la información.

## 8.4 Manejo de errores

Cuando una solicitud no puede procesarse, el backend devuelve una respuesta que permite identificar el tipo de problema.

Los errores pueden estar relacionados con:

- Información incorrecta.
- Datos incompletos.
- Acceso no autorizado.
- Recursos inexistentes.
- Conflictos con información previamente registrada.
- Errores internos del servidor.

El sistema utiliza un formato organizado para las respuestas de error, facilitando su identificación y manejo.

---

# 9. FUNCIONAMIENTO DEL FRONTEND

El frontend es el componente encargado de presentar la plataforma al usuario.

Su estructura permite organizar las pantallas y funcionalidades de manera independiente.

## 9.1 Inicio de la aplicación

Cuando se inicia el frontend, el sistema realiza las configuraciones necesarias y posteriormente carga la aplicación.

Entre estas actividades se encuentran:

- Preparación del almacenamiento local.
- Configuración de la sesión.
- Inicialización de la aplicación.
- Configuración de las rutas.
- Carga de las pantallas correspondientes.

## 9.2 Navegación

La aplicación dispone de diferentes rutas que permiten acceder a sus funcionalidades.

| Ruta | Funcionalidad |
|---|---|
| `/login` | Acceso a la plataforma. |
| `/plan` | Consulta del plan de alimentación. |
| `/despensa` | Gestión de alimentos disponibles. |
| `/diagnostico` | Registro de condiciones, mediciones y objetivos. |
| `/progreso` | Seguimiento de mediciones y evolución. |
| `/rutina` | Consulta de actividades físicas. |
| `/perfil` | Gestión de información personal. |

La navegación permite acceder a las diferentes funcionalidades de acuerdo con la organización de la plataforma.

## 9.3 Componentes reutilizables

El frontend utiliza componentes compartidos para mantener una estructura visual consistente.

Entre estos componentes se encuentran:

- Botones.
- Formularios.
- Tarjetas.
- Modales.
- Pestañas.
- Indicadores de progreso.
- Mensajes de notificación.
- Elementos de navegación.
- Componentes para mostrar información.

Estos elementos pueden utilizarse en diferentes módulos, reduciendo la duplicación de código.

---

# 10. MÓDULOS DEL SISTEMA

## 10.1 Módulo de autenticación

Este módulo permite gestionar el acceso del usuario a la plataforma.

Incluye funcionalidades relacionadas con el inicio de sesión, registro y administración de la sesión.

Actualmente, la autenticación del frontend funciona como mecanismo de demostración y utiliza almacenamiento local.

La autenticación definitiva debe integrarse con el backend.

## 10.2 Módulo de perfil

Permite administrar la información personal del usuario.

La información del perfil sirve como base para identificar y organizar los datos asociados a cada cuenta.

## 10.3 Módulo de diagnóstico

Permite registrar información relacionada con las condiciones de salud del usuario.

También permite registrar mediciones iniciales y definir objetivos.

La información ingresada puede ser utilizada por otros módulos para ajustar las funcionalidades disponibles.

## 10.4 Módulo de mediciones

Permite registrar las medidas corporales del usuario y mantener un historial.

Cada registro representa una medición realizada en una fecha determinada.

Esta información permite consultar la evolución y realizar seguimiento a los cambios registrados.

## 10.5 Módulo de objetivos

Permite establecer objetivos personales relacionados con el seguimiento de la plataforma.

Los objetivos pueden estar relacionados con:

- Pérdida de peso.
- Mantenimiento del peso.
- Ganancia de masa muscular.

El sistema utiliza la información registrada para validar los objetivos y mantener un historial.

## 10.6 Módulo de despensa

Permite registrar los alimentos disponibles para el usuario.

La información de la despensa puede utilizarse como referencia para las propuestas de alimentación.

Este módulo forma parte de las funcionalidades que aún requieren integración completa con el backend.

## 10.7 Módulo de alimentación

Permite consultar planes de alimentación organizados por días y comidas.

Actualmente, la generación del plan utiliza un mecanismo de demostración basado en opciones predefinidas.

La estructura del sistema permite reemplazar posteriormente este mecanismo por una integración con servicios externos o inteligencia artificial.

## 10.8 Módulo de rutina

Permite consultar actividades físicas organizadas semanalmente.

Las rutinas consideran información como el nivel de actividad registrado, los objetivos y determinadas condiciones de salud.

El sistema presenta actividades organizadas por días y contempla jornadas de descanso.

## 10.9 Módulo de progreso

Permite consultar el historial de mediciones y observar los cambios registrados.

La información facilita el seguimiento de los objetivos establecidos y la visualización de la evolución personal.

## 10.10 Módulo de alertas

Permite presentar avisos relacionados con la información registrada por el usuario.

Estas alertas pueden generarse a partir de determinadas condiciones o valores registrados.

Su propósito es brindar orientación y señalar situaciones en las que podría ser conveniente consultar a un profesional.

---

# 11. BASE DE DATOS

NutriVida utiliza MySQL para organizar y almacenar la información de la aplicación.

La base de datos está estructurada mediante tablas que representan las principales entidades del sistema.

## 11.1 Principales tablas

| Tabla | Información almacenada |
|---|---|
| `users` | Información de los usuarios y acceso a la plataforma. |
| `profiles` | Información complementaria del perfil. |
| `health_conditions` | Condiciones de salud registradas. |
| `health_setups` | Configuración relacionada con la declaración de condiciones. |
| `measurements` | Mediciones corporales. |
| `goals` | Objetivos definidos por el usuario. |
| `pantry_items` | Alimentos registrados en la despensa. |
| `meal_plans` | Planes de alimentación. |
| `meal_plan_items` | Elementos que componen los planes. |
| `routines` | Rutinas de ejercicio. |
| `routine_exercises` | Ejercicios asociados a las rutinas. |
| `warnings` | Alertas y recomendaciones generadas. |

## 11.2 Relación entre las tablas

La información se organiza de manera que cada usuario pueda tener diferentes registros asociados.

Por ejemplo:

- Un usuario puede tener múltiples mediciones.
- Un usuario puede registrar diferentes condiciones de salud.
- Un usuario puede tener un historial de objetivos.
- Un plan de alimentación puede contener diferentes comidas.
- Una rutina puede contener diferentes ejercicios.
- Un usuario puede recibir diferentes alertas.

Las relaciones permiten mantener organizada la información y evitar que los datos de diferentes usuarios se mezclen.

## 11.3 Integridad de la información

La base de datos utiliza relaciones y restricciones para mantener la consistencia de los registros.

Estas restricciones ayudan a garantizar que los datos relacionados correspondan a entidades existentes y que las operaciones se realicen de manera controlada.

## 11.4 Migraciones

Las migraciones permiten realizar modificaciones en la estructura de la base de datos sin tener que reconstruirla completamente.

Se utilizan cuando se incorporan nuevas funcionalidades o cuando es necesario actualizar tablas existentes.

Las migraciones deben ejecutarse en el orden establecido y revisarse antes de aplicarlas en ambientes de producción.

---

# 12. ALMACENAMIENTO DE INFORMACIÓN

Actualmente, el frontend utiliza almacenamiento local del navegador para conservar parte de la información.

## 12.1 LocalStorage

`localStorage` es un mecanismo del navegador que permite guardar información y conservarla después de cerrar o actualizar la página.

NutriVida utiliza este mecanismo para almacenar datos asociados con algunas funcionalidades de la aplicación.

## 12.2 Organización del almacenamiento

Los datos se almacenan utilizando claves que permiten identificar las diferentes entidades.

Algunas claves pueden estar asociadas a información general y otras a datos específicos de un usuario.

## 12.3 Migración de datos locales

El sistema dispone de mecanismos para actualizar la estructura de los datos guardados cuando se realizan cambios en la aplicación.

Esto permite adaptar los datos existentes a nuevas versiones del sistema.

## 12.4 Consideraciones

El almacenamiento local es útil durante el desarrollo y la demostración de funcionalidades.

Sin embargo, no reemplaza una base de datos centralizada, ya que los datos permanecen en el navegador del usuario y no se sincronizan automáticamente con otros dispositivos.

La integración con el backend permitirá centralizar la información y mejorar su administración.

---

# 13. SEGURIDAD

La seguridad es un aspecto importante dentro del funcionamiento de NutriVida, especialmente porque la plataforma maneja información personal y relacionada con la salud.

## 13.1 Autenticación

El backend utiliza tokens de autenticación para controlar el acceso a determinadas funcionalidades.

Estos tokens permiten identificar al usuario que realiza una solicitud y verificar que cuenta con autorización para acceder a los recursos correspondientes.

## 13.2 Validación de datos

El sistema valida la información recibida antes de procesarla o almacenarla.

Esto permite reducir errores y evitar el ingreso de información que no cumpla con las condiciones establecidas.

## 13.3 Protección de información

La información debe manejarse de acuerdo con los principios de seguridad y privacidad.

Se recomienda:

- No compartir credenciales.
- Mantener protegidas las variables de entorno.
- Utilizar contraseñas seguras.
- Evitar almacenar información sensible innecesaria.
- Configurar conexiones seguras en ambientes de producción.
- Controlar el acceso a la información de cada usuario.

## 13.4 Seguridad en producción

Antes de publicar el sistema, se deben revisar las configuraciones de seguridad, autenticación, conexión a la base de datos y acceso a los recursos.

Las configuraciones utilizadas en desarrollo no deben trasladarse directamente a producción sin una revisión previa.

---

# 14. PRUEBAS DEL SISTEMA

Las pruebas permiten verificar el funcionamiento de NutriVida y detectar errores antes de implementar cambios.

## 14.1 Pruebas del backend

El backend cuenta con pruebas automatizadas para validar diferentes componentes.

Estas pruebas verifican aspectos como:

- Validación de información.
- Funcionamiento de reglas de negocio.
- Procesamiento de solicitudes.
- Manejo de errores.
- Funcionamiento de los módulos.
- Generación de rutinas.
- Generación de alertas.

## 14.2 Pruebas del frontend

Actualmente, el frontend se valida principalmente mediante pruebas manuales.

Estas pruebas consisten en ejecutar la aplicación y revisar el comportamiento de sus funcionalidades.

Se recomienda verificar:

- Navegación entre pantallas.
- Funcionamiento de formularios.
- Registro de información.
- Consulta de datos.
- Visualización de mensajes.
- Funcionamiento de las funcionalidades principales.

## 14.3 Validación general

Antes de considerar una versión lista para publicación, se recomienda realizar una revisión general de:

- Funcionamiento de los módulos.
- Validación de información.
- Persistencia de los datos.
- Navegación.
- Integración entre componentes.
- Errores visuales.
- Seguridad.

---

# 15. DESPLIEGUE

El despliegue corresponde al proceso de preparar y publicar la aplicación en un entorno de uso.

NutriVida permite desplegar sus componentes de manera independiente.

## 15.1 Despliegue del frontend

El frontend puede construirse para producción utilizando el comando:

```bash
npm run build
```

Este proceso genera los archivos optimizados que posteriormente pueden publicarse en un servicio de alojamiento web.

La configuración actual contempla el despliegue del frontend en Vercel.

## 15.2 Despliegue del backend

Para publicar el backend se requiere:

1. Preparar el servidor.
2. Instalar las dependencias.
3. Configurar las variables de entorno.
4. Preparar la base de datos.
5. Verificar la conexión.
6. Ejecutar el servidor.
7. Comprobar el funcionamiento de la API.

## 15.3 Base de datos en producción

La base de datos debe estar disponible desde el servidor donde se ejecuta el backend.

Se recomienda utilizar conexiones seguras y proteger las credenciales de acceso.

## 15.4 Verificación posterior al despliegue

Una vez publicado el sistema, se deben realizar pruebas para confirmar que:

- La aplicación carga correctamente.
- El frontend está disponible.
- El backend responde.
- La conexión a la base de datos funciona.
- Las funcionalidades disponibles operan correctamente.

---

# 16. MANTENIMIENTO DEL SISTEMA

El mantenimiento permite conservar el funcionamiento de NutriVida y realizar ajustes de acuerdo con las necesidades del proyecto.

## 16.1 Mantenimiento correctivo

Consiste en identificar y corregir errores que afectan el funcionamiento del sistema.

## 16.2 Mantenimiento preventivo

Incluye actividades como:

- Revisión del código.
- Actualización de dependencias.
- Verificación de configuraciones.
- Revisión de seguridad.
- Validación del estado de la base de datos.
- Ejecución de pruebas.

## 16.3 Mantenimiento evolutivo

Consiste en incorporar nuevas funcionalidades o mejorar las existentes.

Al agregar una funcionalidad se recomienda:

1. Identificar el módulo involucrado.
2. Revisar la estructura actual.
3. Definir los cambios necesarios.
4. Implementar la funcionalidad.
5. Realizar pruebas.
6. Documentar los cambios.
7. Integrar la modificación al proyecto.

## 16.4 Control de versiones

Los cambios deben gestionarse mediante Git.

Se recomienda trabajar en ramas de desarrollo y realizar revisiones antes de integrar los cambios a las versiones estables del proyecto.

---

# 17. LIMITACIONES Y ESTADO ACTUAL

NutriVida cuenta con una interfaz funcional y una estructura backend desarrollada para diferentes funcionalidades.

Sin embargo, algunas características todavía se encuentran pendientes de integración.

| Componente | Estado actual |
|---|---|
| Interfaz web | Funcional. |
| Almacenamiento local | Implementado. |
| Backend | Desarrollado para varias funcionalidades. |
| Base de datos | Estructura definida. |
| Integración frontend-backend | Pendiente de completar. |
| Registro e inicio de sesión real | Pendiente de implementación en backend. |
| Despensa | Funcionalidad visual existente; integración con API pendiente. |
| Plan de alimentación | Generación de demostración; integración pendiente. |
| Rutinas | Funcionalidad desarrollada con mecanismos de generación definidos. |
| Alertas | Reglas y funcionamiento desarrollados en backend. |
| Pruebas frontend | Principalmente manuales. |

## 17.1 Trabajo pendiente

Entre las actividades que permitirán continuar la evolución del sistema se encuentran:

- Completar la integración entre frontend y backend.
- Implementar los endpoints de autenticación.
- Implementar la gestión de despensa.
- Implementar la gestión de planes de alimentación.
- Fortalecer las pruebas automatizadas.
- Revisar y mejorar la seguridad.
- Validar el funcionamiento en ambientes de producción.

---

# 18. SOLUCIÓN DE PROBLEMAS

Durante la instalación o ejecución del sistema pueden presentarse inconvenientes relacionados con la configuración, las dependencias o la conexión con los componentes.

| Problema | Posible causa | Solución recomendada |
|---|---|---|
| El frontend no inicia | Dependencias faltantes | Ejecutar `npm install`. |
| El servidor no inicia | Configuración incorrecta | Revisar las variables de entorno. |
| No se conecta a MySQL | Credenciales o conexión incorrectas | Verificar la configuración de la base de datos. |
| Una pantalla aparece vacía | Datos faltantes o almacenamiento local | Revisar los datos guardados y la funcionalidad. |
| La API devuelve errores | Información incorrecta o configuración | Revisar la solicitud y los mensajes del servidor. |
| La aplicación no encuentra una ruta | Configuración de navegación o despliegue | Revisar las rutas del frontend. |
| Los cambios no aparecen | Versión anterior o caché | Actualizar la aplicación y verificar el despliegue. |

Cuando se presente un error, se recomienda revisar primero la consola del navegador y los registros del servidor para identificar su origen.

---

# 19. RECOMENDACIONES TÉCNICAS

Para facilitar el mantenimiento y la evolución de NutriVida se recomienda:

- Mantener la estructura modular del proyecto.
- Evitar duplicar componentes y lógica.
- Documentar los cambios importantes.
- Realizar pruebas antes de integrar nuevas funcionalidades.
- Mantener actualizadas las dependencias.
- Utilizar variables de entorno para configuraciones sensibles.
- Revisar las migraciones antes de ejecutarlas.
- Mantener copias de seguridad de la base de datos.
- Verificar el funcionamiento después de cada despliegue.
- Completar progresivamente la integración entre frontend y backend.

---

# 20. CONCLUSIONES

NutriVida es una plataforma web orientada al acompañamiento de hábitos saludables mediante el registro y seguimiento de información personal, condiciones de salud, mediciones, objetivos, alimentación y actividad física.

Su estructura técnica está organizada en componentes que permiten separar la interfaz de usuario, el procesamiento de información y el almacenamiento de datos.

La organización modular facilita el mantenimiento y la incorporación de nuevas funcionalidades, mientras que las tecnologías utilizadas permiten continuar con el desarrollo y evolución de la plataforma.

Este manual proporciona una guía general para comprender el sistema, instalarlo, ejecutarlo y realizar actividades básicas de mantenimiento, sirviendo como apoyo para el equipo técnico encargado de su desarrollo y administración.
