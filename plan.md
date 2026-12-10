# plan.md — Paul Travel

> Documento 3 de 5 SDD. Fuente del Capítulo III del Informe Técnico Final.
> Versión: 1.0 · Fecha: 10/12/2026

---

## 1. Stack tecnológico

La metodología SDD es agnóstica a herramientas. Para este proyecto se emplean:

| Rol en el proyecto | Herramienta | Uso específico |
|---|---|---|
| Agente de desarrollo (SDD) | **Antigravity APP** | Genera el código siguiendo `project-rules.md`, `spec.md`, `plan.md` y `tasks.md` |
| Generación de interfaces (UI) | **Google Stitch** | Diseño de las 10 pantallas con la paleta de Paul Travel |
| Base de datos y servicios cloud | **Firebase** | Authentication, Cloud Firestore, Hosting y reglas de seguridad |

Tecnologías de soporte: React 18, Vite, React Router 6, Tailwind CSS, Firebase SDK web (modular), Lucide React (íconos), Firebase CLI.

## 2. Arquitectura

Arquitectura en capas, de una sola aplicación cliente:

```
Pantallas (screens)  →  Servicios (services)  →  Firebase (Auth / Firestore)
        ↓                        ↑
 Componentes (components)   Modelos (models)
```

- **screens/**: una pantalla por ruta; solo manejan estado de la vista y llaman a servicios.
- **components/**: piezas reutilizables (tarjeta de paquete, barra de navegación, campo de formulario, insignia de estado, cargando).
- **services/**: única capa que habla con Firebase.
- **models/**: forma de los datos y funciones de validación y mapeo.
- **context/**: `AuthContext` expone el usuario actual y su rol a toda la app.

## 3. Estructura de carpetas

```
paul-travel/
├── project-rules.md
├── spec.md
├── plan.md
├── tasks.md
├── walkthrough.md
├── firebase.json
├── firestore.rules
├── .env.example
├── package.json
├── public/
│   └── img/
│       ├── logo.png
│       └── paquetes/              # imágenes de los paquetes
└── src/
    ├── main.jsx
    ├── App.jsx                    # definición de rutas
    ├── firebase.js                # inicialización de Firebase
    ├── context/
    │   └── AuthContext.jsx
    ├── models/
    │   ├── usuario.js
    │   ├── paquete.js
    │   └── reserva.js
    ├── services/
    │   ├── authService.js
    │   ├── usuariosService.js
    │   ├── paquetesService.js
    │   ├── reservasService.js
    │   └── seedService.js         # carga de datos iniciales (solo admin)
    ├── screens/
    │   ├── LoginScreen.jsx
    │   ├── RegisterScreen.jsx
    │   ├── HomeScreen.jsx
    │   ├── PackageDetailScreen.jsx
    │   ├── BookingScreen.jsx
    │   ├── MyBookingsScreen.jsx
    │   ├── ProfileScreen.jsx
    │   └── admin/
    │       ├── AdminPackagesScreen.jsx
    │       ├── AdminPackageFormScreen.jsx
    │       └── AdminBookingsScreen.jsx
    └── components/
        ├── PackageCard.jsx
        ├── BottomNav.jsx
        ├── TopBar.jsx
        ├── FormField.jsx
        ├── StatusBadge.jsx
        ├── Loader.jsx
        └── ProtectedRoute.jsx
```

> Al terminar, reemplazar este árbol por el real generado por Antigravity.

## 4. Mapa de navegación

```
Login ──► Registro ──┐
  │                  │
  ▼                  ▼
 ¿rol?
  ├─ turista ─► Home ──► Detalle ──► Reservar ──► Mis reservas
  │               │                                    │
  │               └──────── Barra inferior ────────────┤
  │                  (Explorar · Mis reservas · Perfil)│
  │                                                    ▼
  │                                                 Perfil ──► Cerrar sesión ──► Login
  │
  └─ admin ──► Admin: Paquetes ──► Formulario de paquete (crear/editar)
                    │
                    ├─ Admin: Reservas
                    └─ Perfil ──► Cerrar sesión ──► Login
        (Barra inferior admin: Paquetes · Reservas · Perfil)
```

### Rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | LoginScreen | Público |
| `/registro` | RegisterScreen | Público |
| `/` | HomeScreen | turista |
| `/paquete/:id` | PackageDetailScreen | turista |
| `/reservar/:id` | BookingScreen | turista |
| `/mis-reservas` | MyBookingsScreen | turista |
| `/perfil` | ProfileScreen | autenticado |
| `/admin/paquetes` | AdminPackagesScreen | admin |
| `/admin/paquetes/nuevo` | AdminPackageFormScreen | admin |
| `/admin/paquetes/:id` | AdminPackageFormScreen | admin |
| `/admin/reservas` | AdminBookingsScreen | admin |

`ProtectedRoute` redirige a `/login` si no hay sesión y a la pantalla de inicio de su rol si intenta entrar a una ruta ajena.

## 5. Servicios (contrato)

| Servicio | Funciones |
|---|---|
| `authService` | `registrar(nombre, correo, clave)`, `iniciarSesion(correo, clave)`, `cerrarSesion()`, `escucharSesion(callback)` |
| `usuariosService` | `obtenerUsuario(uid)`, `actualizarPerfil(uid, datos)` |
| `paquetesService` | `listarActivos()`, `listarTodos()`, `obtenerPaquete(id)`, `crearPaquete(datos)`, `actualizarPaquete(id, datos)`, `eliminarPaquete(id)` |
| `reservasService` | `crearReserva(usuario, paquete, fecha, personas)`, `listarMisReservas(uid)`, `listarTodas(estado?)`, `cancelarReserva(id)`, `cambiarEstado(id, estado)` |
| `seedService` | `cargarPaquetesIniciales()` |

## 6. Reglas de seguridad de Firestore (`firestore.rules`)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function autenticado() { return request.auth != null; }

    function esAdmin() {
      return autenticado() &&
        get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == 'admin';
    }

    match /usuarios/{uid} {
      allow read: if autenticado() && (request.auth.uid == uid || esAdmin());
      allow create: if autenticado() && request.auth.uid == uid
                    && request.resource.data.rol == 'turista';
      allow update: if autenticado() && request.auth.uid == uid
                    && request.resource.data.rol == resource.data.rol;
      allow delete: if false;
    }

    match /paquetes/{id} {
      allow read: if autenticado();
      allow create, update, delete: if esAdmin();
    }

    match /reservas/{id} {
      allow read: if autenticado() &&
                  (resource.data.uidUsuario == request.auth.uid || esAdmin());
      allow create: if autenticado()
                    && request.resource.data.uidUsuario == request.auth.uid
                    && request.resource.data.estado == 'pendiente';
      allow update: if esAdmin() ||
                    (autenticado()
                     && resource.data.uidUsuario == request.auth.uid
                     && resource.data.estado == 'pendiente'
                     && request.resource.data.estado == 'cancelada'
                     && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['estado']));
      allow delete: if false;
    }
  }
}
```

## 7. Decisiones de diseño

| Decisión | Motivo |
|---|---|
| App web móvil en lugar de app nativa | El entregable exige despliegue en Firebase Hosting y demostración desde navegador |
| Firestore en lugar de Realtime Database | Consultas filtradas por rol, usuario y estado; modelo por colecciones |
| Copiar título y destino dentro de la reserva | Conserva el historial aunque el administrador edite o elimine el paquete |
| Sin Firebase Storage | Evita el plan de pago; imágenes en `public/img/` o por URL |
| Rol asignado manualmente para `admin` | Impide que un usuario se otorgue permisos desde la app |
| Lógica de Firebase solo en `services/` | Facilita pruebas, mantenimiento y la explicación en la exposición |

## 8. Despliegue

1. Crear proyecto en Firebase y habilitar Authentication (correo/contraseña) y Cloud Firestore.
2. Registrar la app web y copiar la configuración a `.env`.
3. `npm run build` genera la carpeta `dist/`.
4. `firebase.json` apunta `hosting.public` a `dist` con reescritura de todas las rutas a `/index.html`.
5. `firebase deploy --only hosting,firestore:rules`.
6. Verificar la URL `https://<proyecto>.web.app` desde un celular.

## 9. Trazabilidad requisitos → componentes

| Requisito | Pantallas | Servicios |
|---|---|---|
| RF-01 | Login, Registro | authService, usuariosService |
| RF-02 | Home | paquetesService |
| RF-03 | Detalle | paquetesService |
| RF-04 | Reservar | reservasService |
| RF-05 | Mis reservas | reservasService |
| RF-06 | Admin: Paquetes, Formulario | paquetesService |
| RF-07 | Admin: Reservas | reservasService |
| RF-08 | Perfil | usuariosService, authService |
