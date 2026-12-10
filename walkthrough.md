# walkthrough.md — Paul Travel

> Documento 5 de 5 SDD. Fuente del Capítulo V del Informe Técnico Final (sección crítica de evaluación).
> **Estado: PLANTILLA.** La app aún no está construida. Los resultados obtenidos se completan al probar la versión final. No registrar un resultado que no se haya verificado.

---

## 1. Datos de la prueba

| Dato | Valor |
|---|---|
| Aplicación | Paul Travel |
| URL desplegada | `https://[proyecto].web.app` |
| Dispositivo de prueba | [Modelo de celular] |
| Navegador | [Chrome / Safari] |
| Fecha de prueba | [dd/mm/2026] |
| Cuenta turista | [correo de prueba] |
| Cuenta admin | [correo de prueba] |

## 2. Recorrido funcional (guion de capturas reales)

Cada captura debe provenir del celular o navegador ejecutando la versión final. Guardarlas en `docs/capturas/` con el nombre indicado.

### Flujo del turista

| Fig. | Archivo | Pantalla | Qué mostrar |
|---|---|---|---|
| 1 | `01-login.png` | Login | Logo, campos y botón; un intento con error de credenciales |
| 2 | `02-registro.png` | Registro | Formulario con validación de campos vacíos |
| 3 | `03-home.png` | Home / Catálogo | Tarjetas de paquetes con precio y duración |
| 4 | `04-filtros.png` | Home con filtros | Búsqueda o categoría aplicada y resultados filtrados |
| 5 | `05-detalle.png` | Detalle | Itinerario, precio y botón "Reservar" |
| 6 | `06-reservar.png` | Reservar | Fecha, personas y total calculado |
| 7 | `07-mis-reservas.png` | Mis reservas | Reserva en estado "Pendiente" |
| 8 | `08-cancelar.png` | Mis reservas | Reserva cancelada |
| 9 | `09-perfil.png` | Perfil | Datos del usuario y botón "Cerrar sesión" |

### Flujo del administrador

| Fig. | Archivo | Pantalla | Qué mostrar |
|---|---|---|---|
| 10 | `10-admin-paquetes.png` | Admin: Paquetes | Listado con acciones editar y eliminar |
| 11 | `11-admin-form.png` | Admin: Formulario | Creación o edición de un paquete |
| 12 | `12-admin-reservas.png` | Admin: Reservas | Reserva del turista confirmada o rechazada |
| 13 | `13-firestore.png` | Consola Firebase | Colecciones `usuarios`, `paquetes` y `reservas` con datos |

## 3. Matriz de casos de prueba

Completar las columnas **Resultado obtenido** y **Estado** (Aprobado / Fallido) solo después de ejecutar cada caso.

| ID | Requisito | Funcionalidad | Datos / acción | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|
| CP-01 | RF-01 | Login válido | Correo y clave correctos de turista | Ingresa al Home | | |
| CP-02 | RF-01 | Login inválido | Clave incorrecta | Mensaje de error en español; no ingresa | | |
| CP-03 | RF-01 | Registro válido | Nombre, correo nuevo y clave de 6+ caracteres | Cuenta creada y acceso al Home | | |
| CP-04 | RF-01 | Formulario vacío | Enviar Registro sin datos | Errores junto a cada campo | | |
| CP-05 | RF-02 | Listado | Abrir Home | Muestra solo paquetes activos | | |
| CP-06 | RF-02 | Filtro por categoría | Elegir "aventura" | Solo paquetes de esa categoría | | |
| CP-07 | RF-03 | Detalle | Tocar un paquete | Muestra itinerario, precio y duración | | |
| CP-08 | RF-04 | Crear reserva | Fecha futura y 3 personas | Reserva "pendiente" con total = precio × 3 | | |
| CP-09 | RF-04 | Fecha inválida | Fecha pasada | Rechaza con mensaje de error | | |
| CP-10 | RF-05 | Cancelar reserva | Cancelar una reserva pendiente | Estado cambia a "cancelada" | | |
| CP-11 | RF-06 | Crear paquete | Admin llena el formulario y guarda | Paquete visible en el Home del turista | | |
| CP-12 | RF-06 | Eliminar / desactivar | Admin desactiva un paquete | Deja de verse en el Home del turista | | |
| CP-13 | RF-07 | Confirmar reserva | Admin confirma una reserva pendiente | El turista ve el estado "confirmada" | | |
| CP-14 | RNF-03 | Control por rol | Turista abre `/admin/paquetes` | Es redirigido y no ve la administración | | |
| CP-15 | RNF-03 | Reglas Firestore | Turista intenta leer reservas ajenas | La operación es denegada | | |
| CP-16 | RF-08 | Cerrar sesión | Tocar "Cerrar sesión" | Vuelve al Login | | |

## 4. Incidencias encontradas

| N° | Descripción | Caso afectado | Solución aplicada | Estado |
|---|---|---|---|---|
| — | — | — | — | — |

## 5. Resumen de resultados

| Concepto | Valor |
|---|---|
| Casos ejecutados | [ ] de 16 |
| Aprobados | [ ] |
| Fallidos | [ ] |
| Requisitos implementados | [ ] de 8 |
| Requisitos parciales | [ ] |

## 6. Conclusión de la verificación

[Redactar al finalizar: qué funciona, qué quedó parcial y qué se reporta como limitación en el informe.]
