# spec.md — Paul Travel

> Documento 2 de 5 SDD. Fuente del Capítulo II del Informe Técnico Final.
> Versión: 1.0 · Fecha: 10/12/2026

---

## 1. Resumen funcional

Paul Travel permite que un turista se registre, explore paquetes turísticos, vea el detalle, reserve indicando fecha y número de personas, y consulte o cancele sus reservas. El administrador gestiona el catálogo de paquetes (crear, editar, eliminar) y confirma o rechaza las reservas.

## 2. Actores / roles

| Rol | Descripción y permisos |
|---|---|
| Turista | Se registra e inicia sesión. Consulta y filtra paquetes, ve el detalle, crea reservas, ve sus reservas y cancela las que estén pendientes. Edita su perfil. |
| Administrador | Inicia sesión con cuenta de rol `admin`. Crea, edita y elimina paquetes. Ve todas las reservas y las confirma o rechaza. |

## 3. Requisitos funcionales (RF)

| ID | Nombre | Descripción | Rol | Estado |
|---|---|---|---|---|
| RF-01 | Registro e inicio de sesión | Registro con nombre, correo y contraseña; inicio de sesión con Firebase Authentication; validación de credenciales y mensajes de error. | Ambos | Pendiente |
| RF-02 | Listado y filtro de paquetes | Muestra paquetes activos en tarjetas; búsqueda por texto y filtro por categoría y rango de precio. | Turista | Pendiente |
| RF-03 | Detalle del paquete | Muestra imagen, destino, duración, precio por persona, descripción e itinerario del paquete. | Turista | Pendiente |
| RF-04 | Crear reserva | Formulario con fecha de viaje (futura) y número de personas (1 a 15); calcula el total y guarda la reserva en estado `pendiente`. | Turista | Pendiente |
| RF-05 | Mis reservas | Lista las reservas del turista con su estado; permite cancelar las que están en `pendiente`. | Turista | Pendiente |
| RF-06 | CRUD de paquetes | Crear, listar, editar, eliminar y activar/desactivar paquetes con validación de campos. | Admin | Pendiente |
| RF-07 | Gestión de reservas | Lista todas las reservas, filtra por estado y permite confirmar o rechazar las pendientes. | Admin | Pendiente |
| RF-08 | Perfil y cierre de sesión | Muestra y edita el nombre y teléfono del usuario; cierra la sesión. | Ambos | Pendiente |

> Al finalizar el proyecto, cambiar cada estado a **Implementado** o **Parcial** según lo realmente logrado.

### Reglas de negocio

- **RN-01:** `total = precio × numPersonas`, calculado en el servicio antes de guardar.
- **RN-02:** La fecha de viaje debe ser posterior a la fecha actual.
- **RN-03:** `numPersonas` es un entero entre 1 y 15.
- **RN-04:** Estados de reserva: `pendiente` → `confirmada` | `rechazada` (admin) o `cancelada` (turista, solo desde `pendiente`).
- **RN-05:** Un paquete con `activo = false` no se muestra al turista.
- **RN-06:** Al reservar se guarda una copia del título y destino del paquete en la reserva (para conservar el historial si el paquete cambia).

## 4. Requisitos no funcionales (RNF)

| ID | Categoría | Descripción (criterio medible) |
|---|---|---|
| RNF-01 | Compatibilidad | Funciona en Chrome, Safari y Edge móviles recientes; diseño responsivo desde 360 px de ancho. |
| RNF-02 | Usabilidad | Interfaz 100 % en español; todo error de formulario se muestra junto al campo; navegación inferior con máximo 3 opciones. |
| RNF-03 | Seguridad / sesión | Rutas protegidas por rol; reglas de Firestore que impiden que un turista lea reservas ajenas o modifique paquetes; sesión persistente hasta cerrar sesión. |
| RNF-04 | Rendimiento | El listado de paquetes carga en menos de 2 segundos con conexión 4G; indicador de carga en toda operación asíncrona. |
| RNF-05 | Disponibilidad | Aplicación desplegada en Firebase Hosting con HTTPS en dominio `*.web.app`. |

## 5. Autenticación y seguridad (Firebase)

- **Firebase Authentication** con método correo y contraseña (contraseña mínima de 6 caracteres).
- Al registrarse se crea el documento `usuarios/{uid}` con `rol = "turista"`.
- El rol `admin` se asigna manualmente en la consola de Firebase (campo `rol`).
- Tras iniciar sesión, la app lee `usuarios/{uid}` y redirige según el rol.
- Las **reglas de seguridad de Firestore** (detalladas en `plan.md`) aplican:
  - Paquetes: lectura para usuarios autenticados; escritura solo `admin`.
  - Reservas: el turista crea y lee las suyas; solo puede cambiar el estado a `cancelada`; `admin` lee todas y cambia el estado.
  - Usuarios: cada uno lee y edita su propio perfil, sin poder cambiar su rol.

## 6. Modelo de datos (Cloud Firestore)

### Colección `usuarios` (ID del documento = `uid` de Auth)

| Campo | Tipo | Descripción |
|---|---|---|
| uid | string | Identificador de Firebase Auth |
| nombre | string | Nombre completo |
| correo | string | Correo electrónico |
| telefono | string | Teléfono (opcional) |
| rol | string | `turista` o `admin` |
| creadoEn | timestamp | Fecha de registro |

### Colección `paquetes` (ID automático)

| Campo | Tipo | Descripción |
|---|---|---|
| titulo | string | Nombre del paquete (ej. "Machu Picchu Clásico") |
| destino | string | Ciudad o región |
| categoria | string | `aventura`, `cultural`, `naturaleza`, `gastronomico` |
| precio | number | Precio por persona en soles (S/) |
| duracionDias | number | Duración en días |
| descripcion | string | Descripción general |
| itinerario | array\<string\> | Un elemento por día |
| imagenUrl | string | Ruta o URL de la imagen |
| activo | boolean | Visible para turistas |
| creadoEn | timestamp | Fecha de creación |

### Colección `reservas` (ID automático)

| Campo | Tipo | Descripción |
|---|---|---|
| uidUsuario | string | Dueño de la reserva (ref. a `usuarios`) |
| nombreUsuario | string | Copia del nombre del turista |
| idPaquete | string | Referencia a `paquetes` |
| tituloPaquete | string | Copia del título (RN-06) |
| destino | string | Copia del destino |
| fechaViaje | timestamp | Fecha elegida |
| numPersonas | number | Entre 1 y 15 |
| total | number | `precio × numPersonas` |
| estado | string | `pendiente`, `confirmada`, `rechazada`, `cancelada` |
| creadoEn | timestamp | Fecha de creación |

**Relaciones:** un usuario tiene muchas reservas; un paquete tiene muchas reservas.

## 7. Catálogo de pantallas

| N° | Pantalla | Rol | Propósito funcional |
|---|---|---|---|
| 1 | Login (Splash con logo) | Ambos | Autenticación e ingreso (RF-01) |
| 2 | Registro | Turista | Creación de cuenta (RF-01) |
| 3 | Home / Catálogo | Turista | Listado, búsqueda y filtros de paquetes (RF-02) |
| 4 | Detalle del paquete | Turista | Información completa y botón "Reservar" (RF-03) |
| 5 | Reservar | Turista | Formulario de fecha y personas con total (RF-04) |
| 6 | Mis reservas | Turista | Lista de reservas y cancelación (RF-05) |
| 7 | Perfil | Ambos | Ver y editar datos; cerrar sesión (RF-08) |
| 8 | Admin: Paquetes | Admin | Listado del catálogo con editar, eliminar y activar (RF-06) |
| 9 | Admin: Formulario de paquete | Admin | Crear o editar un paquete (RF-06) |
| 10 | Admin: Reservas | Admin | Ver y confirmar/rechazar reservas (RF-07) |

## 8. Datos iniciales (semilla)

Mínimo 6 paquetes cargados para la demostración:

| Título | Destino | Categoría | Días | Precio (S/) |
|---|---|---|---|---|
| Machu Picchu Clásico | Cusco | cultural | 4 | 1 450 |
| Valle Sagrado Express | Cusco | cultural | 2 | 520 |
| Montaña de 7 Colores | Cusco | aventura | 1 | 160 |
| Laguna Humantay | Cusco | naturaleza | 1 | 140 |
| Choquequirao Trek | Apurímac | aventura | 4 | 1 200 |
| Cañón del Colca | Arequipa | naturaleza | 3 | 780 |

Los precios son referenciales para la demostración académica.

## 9. Fuera de alcance (v1.0)

Pagos en línea, control de cupos por fecha, reseñas y calificaciones, notificaciones push, chat con la agencia, modo offline avanzado, multi-idioma.
