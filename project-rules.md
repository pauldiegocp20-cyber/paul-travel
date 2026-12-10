# project-rules.md — Paul Travel

> Documento 1 de 5 de la metodología Spec-Driven Development (SDD).
> Fuente del Capítulo I del Informe Técnico Final.
> Versión: 1.0 · Fecha: 10/12/2026 · Asignatura: Programación Móvil · UTEA · Semestre 2026-II

---

## 1. Contexto y problema

**Paul Travel** es una agencia de turismo que ofrece paquetes turísticos en el sur andino del Perú (Cusco, Apurímac, Arequipa) y otros destinos nacionales.

**Problema detectado:** la agencia atiende consultas y reservas por mensajería informal (WhatsApp, llamadas, redes sociales). Esto genera:
- Información de paquetes y precios dispersa y desactualizada.
- Reservas sin registro formal, con riesgo de duplicidad o pérdida.
- Dificultad del turista para consultar el estado de su reserva.
- Carga operativa alta para el personal de la agencia.

**Solución:** una aplicación móvil web (mobile-first) donde el turista explora paquetes y reserva en línea, y el administrador gestiona el catálogo y las reservas desde un solo lugar.

**Público objetivo:** turistas nacionales y extranjeros que usan el celular para planificar viajes, y personal administrativo de la agencia.

## 2. Objetivos

- **General:** desarrollar una aplicación móvil web para Paul Travel que permita consultar paquetes turísticos y gestionar reservas, aplicando Spec-Driven Development.
- **Específicos:**
  1. Implementar autenticación con roles (turista y administrador) usando Firebase Authentication.
  2. Implementar el catálogo de paquetes y el flujo de reserva con persistencia en Cloud Firestore.
  3. Desplegar la aplicación en Firebase Hosting con reglas de seguridad alineadas a los roles.

## 3. Metodología SDD

Flujo obligatorio de documentos en la raíz del proyecto:

`project-rules.md` → `spec.md` → `plan.md` → `tasks.md` → `walkthrough.md`

- La metodología es **agnóstica a herramientas**. Para este proyecto se usan tres herramientas estandarizadas.
- Ningún código se escribe sin que el requisito exista antes en `spec.md`.
- Si el código cambia el comportamiento, primero se actualiza el documento correspondiente.

| Rol | Herramienta | Uso |
|---|---|---|
| Agente de desarrollo | **Antigravity APP** | Genera y modifica el código guiado por los 5 documentos SDD |
| Interfaces gráficas | **Google Stitch** | Genera las pantallas y componentes visuales |
| Backend / servicios | **Firebase** | Authentication, Cloud Firestore, Hosting |

## 4. Reglas técnicas

- Tipo de app: **aplicación web móvil responsiva (mobile-first)**, diseñada para 360 px a 430 px de ancho y adaptable a escritorio.
- Stack: **React + Vite (JavaScript)**, React Router, Firebase SDK web (modular v9+).
- Estilos: **Tailwind CSS** con los colores definidos en la sección 5.
- Despliegue obligatorio en **Firebase Hosting** (dominio `*.web.app`).
- No usar Firebase Storage (requiere plan de pago). Las imágenes de paquetes se guardan en `public/img/` o como URL en el campo `imagenUrl`.
- Las claves de configuración de Firebase van en variables de entorno (`.env`), no en el repositorio.
- No usar librerías de pago ni servicios externos distintos a los tres definidos.

## 5. Reglas visuales (identidad de marca)

Basadas en el logotipo oficial de Paul Travel (avión, palmera, montaña, sol y mar).

| Elemento | Valor |
|---|---|
| Azul marino (primario, títulos, barra superior) | `#12305A` |
| Azul turquesa (acciones, enlaces, acentos) | `#1788B5` |
| Naranja atardecer (botón principal de reserva, destacados) | `#F4A12D` |
| Fondo general | `#F5F9FC` |
| Superficie (tarjetas) | `#FFFFFF` |
| Texto secundario | `#5B6B7F` |
| Error | `#D64545` |
| Éxito | `#2E9E6B` |

- Tipografía de títulos: **Lora** o **Playfair Display** (serif, como el logotipo).
- Tipografía de texto e interfaz: **Montserrat**.
- Esquinas redondeadas (12 px en tarjetas, 999 px en botones principales).
- Logotipo en `public/img/logo.png`, visible en Login y en la barra superior de Home.
- Íconos de una sola familia (por ejemplo, Lucide).
- Interfaz **100 % en español**.

## 6. Reglas de código

- Estructura de carpetas obligatoria: `src/models/`, `src/services/`, `src/screens/`, `src/components/`.
- Toda lectura o escritura en Firebase se hace **solo desde `src/services/`**. Las pantallas no importan Firebase directamente.
- Nombres de archivos de pantallas en PascalCase (`HomeScreen.jsx`); servicios en camelCase (`paquetesService.js`).
- Todo formulario valida los datos antes de enviarlos y muestra el error junto al campo.
- Toda operación asíncrona muestra un estado de carga y maneja errores con mensajes en español.
- Los comentarios del código se escriben en español y solo donde aporten claridad.

## 7. Reglas de seguridad

- Solo usuarios autenticados acceden al catálogo y a las reservas.
- El rol se guarda en `usuarios/{uid}.rol`. Todo registro nuevo es `turista`; el rol `admin` se asigna manualmente en la consola de Firebase.
- Solo `admin` crea, edita o elimina paquetes y cambia el estado de reservas.
- Cada turista lee y cancela únicamente **sus propias** reservas.
- Las reglas de Firestore se publican junto con la app y reflejan exactamente estas reglas.
- Las rutas de administración están protegidas en la interfaz y en las reglas.

## 8. Reglas de alcance y documentación

- La app y el informe deben coincidir: **no se documenta nada que no exista y funcione**.
- Lo que quede pendiente se reporta en "Limitaciones" del informe.
- Fuera de alcance de la versión 1.0: pagos en línea, control de cupos, reseñas, notificaciones push, chat.
- Los 5 archivos `.md` se mantienen actualizados hasta la versión final y viven en la raíz del repositorio.
- Las capturas del informe deben ser de la app real desplegada o ejecutándose; no se aceptan mockups.

## 9. Criterios de aceptación del proyecto

1. Todos los requisitos marcados como "Implementado" en `spec.md` funcionan en vivo.
2. La app está accesible en un enlace `*.web.app`.
3. El repositorio contiene el código y los 5 archivos SDD en su versión final.
4. El informe PDF coincide con la app presentada.
