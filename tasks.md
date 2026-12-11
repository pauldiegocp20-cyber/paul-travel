# tasks.md — Paul Travel

> Documento 4 de 5 SDD. Fuente del Capítulo IV del Informe Técnico Final.
> Versión: 1.0 · Fecha de inicio: 10/12/2026 · Entrega: 18/12/2026 23:59
>
> **Instrucción:** marcar `[x]` solo cuando la tarea esté realmente terminada y probada. El porcentaje de cada fase se calcula con las tareas marcadas.

---

## Resumen de avance

| Fase | Actividad principal | Fechas previstas | Estado | % Avance |
|---|---|---|---|---|
| Fase 1 | Definición SDD inicial (project-rules, spec, plan, tasks) | 10 dic | Completado | 100 % |
| Fase 2 | Configuración del proyecto, navegación y UI base | 11 – 12 dic | En progreso | 43 % |
| Fase 3 | Implementación de lógica, servicios y base de datos | 13 – 15 dic | En progreso | 63 % |
| Fase 4 | Pruebas, despliegue y ajustes finales | 16 – 17 dic | Pendiente | 0 % |

---

## Fase 1 — Definición SDD inicial

- [x] T-01 Redactar `project-rules.md`
- [x] T-02 Redactar `spec.md` (RF, RNF, modelo de datos, pantallas)
- [x] T-03 Redactar `plan.md` (stack, arquitectura, reglas de seguridad)
- [x] T-04 Redactar `tasks.md`

## Fase 2 — Configuración, navegación y UI base

**Firebase**
- [ ] T-05 Crear proyecto Firebase y registrar la app web
- [ ] T-06 Habilitar Authentication (correo/contraseña)
- [ ] T-07 Crear base Cloud Firestore en modo producción
- [ ] T-08 Inicializar Firebase Hosting con Firebase CLI

**Proyecto**
- [x] T-09 Crear proyecto React + Vite y configurar Tailwind con la paleta de Paul Travel
- [x] T-10 Crear la estructura de carpetas definida en `plan.md`
- [x] T-11 Crear `firebase.js` con variables de entorno (`.env`)
- [x] T-12 Copiar el logo a `public/img/logo.png`

**Interfaz (Google Stitch)**
- [ ] T-13 Diseñar en Stitch: Login, Registro y Home
- [ ] T-14 Diseñar en Stitch: Detalle, Reservar, Mis reservas y Perfil
- [ ] T-15 Diseñar en Stitch: pantallas de administración (Paquetes, Formulario, Reservas)
- [ ] T-16 Importar las pantallas a `src/screens/` con Antigravity

**Navegación**
- [x] T-17 Configurar React Router con las rutas de `plan.md`
- [x] T-18 Crear `TopBar`, `BottomNav` (turista y admin) y `ProtectedRoute`

## Fase 3 — Lógica, servicios y base de datos

**Autenticación (RF-01, RF-08)**
- [x] T-19 Implementar `authService` y `AuthContext`
- [x] T-20 Registro: crear usuario en Auth y documento en `usuarios`
- [x] T-21 Login con redirección según rol
- [x] T-22 Validaciones de formularios y mensajes de error en español
- [x] T-23 Perfil: ver y editar datos, cerrar sesión

**Paquetes (RF-02, RF-03, RF-06)**
- [x] T-24 Implementar `paquetesService`
- [x] T-25 Cargar datos iniciales (6 paquetes) con `seedService`
- [x] T-26 Home: tarjetas, búsqueda por texto y filtros de categoría y precio
- [x] T-27 Pantalla de detalle con itinerario
- [x] T-28 Admin: listado, crear, editar, eliminar y activar/desactivar paquetes

**Reservas (RF-04, RF-05, RF-07)**
- [ ] T-29 Implementar `reservasService` (total, validaciones RN-01 a RN-04)
- [ ] T-30 Pantalla Reservar con cálculo de total en vivo
- [ ] T-31 Mis reservas con cancelación de pendientes
- [ ] T-32 Admin: listado de reservas, filtro por estado, confirmar y rechazar

**Seguridad**
- [ ] T-33 Escribir y publicar `firestore.rules`
- [ ] T-34 Asignar rol `admin` manualmente a una cuenta de prueba en la consola

## Fase 4 — Pruebas, despliegue y ajustes finales

- [ ] T-35 Ejecutar la matriz de casos de prueba de `walkthrough.md` (CP-01 a CP-14)
- [ ] T-36 Corregir errores encontrados y repetir pruebas fallidas
- [ ] T-37 Probar en celular real (Chrome Android o Safari iOS)
- [ ] T-38 `npm run build` y `firebase deploy` en Hosting
- [ ] T-39 Verificar la URL `*.web.app` desde el celular con datos reales
- [ ] T-40 Tomar capturas reales siguiendo el flujo del walkthrough
- [ ] T-41 Actualizar `spec.md` (estados de RF) y `plan.md` (árbol real de carpetas)
- [ ] T-42 Completar `walkthrough.md` con los resultados obtenidos
- [ ] T-43 Subir el código y los 5 archivos `.md` al repositorio Git
- [ ] T-44 Redactar el informe, exportar a PDF y subir a Classroom
- [ ] T-45 Ensayar la exposición en vivo

---

## Cómo calcular el porcentaje

`% de fase = tareas marcadas ÷ tareas totales de la fase × 100`

| Fase | Tareas totales |
|---|---|
| Fase 1 | 4 (T-01 a T-04) |
| Fase 2 | 14 (T-05 a T-18) |
| Fase 3 | 16 (T-19 a T-34) |
| Fase 4 | 11 (T-35 a T-45) |

## Registro de cambios de alcance

| Fecha | Cambio | Motivo |
|---|---|---|
| — | — | — |
