# Rediseño de la interfaz de UPark: antes y después

Rediseño hecho el 12 de diciembre de 2026, con foco en el área de administración. Las capturas se tomaron en el mismo navegador (Chromium, 1440 × 900, modo claro), con sesión de super admin y los mismos datos locales. La hora de cada captura es la de Costa Rica.

Skills de diseño usadas: **impeccable** (dirección y sistema visual), **redesign-skill** (auditoría de la UI anterior) y **emil-design-eng** (estados, transiciones y detalle de controles).

## Qué cambió en general

- **Sistema visual común**: neutros cálidos de la misma familia que el mapa, morado ULACIT como único acento (acciones principales, selección, foco) y el semáforo (verde, amarillo, rojo) para los estados. Todo en `app/globals.css`.
- **Controles comunes**: botones (principal, secundario, peligro), campos, insignias de estado, tablas, chips y placas en un solo vocabulario, con estados hover, foco, presionado y deshabilitado.
- **Admin con barra lateral**: navegación fija con la sección actual marcada, contador de solicitudes pendientes y sesión abajo. En celular se vuelve barra superior.
- **Listas en tablas** y formularios de alta en un panel lateral fijo, para no tener que bajar hasta el final de la página.
- **Acciones destructivas** (desactivar, cancelar, quitar rol) en rojo y con confirmación.
- **Estados vacíos** que explican qué hacer, y un esqueleto de carga en lugar de "Cargando…".

## Inicio público (mapa y disponibilidad)

Misma estructura y semáforo. Marca nueva, fondo cálido, la lista pasa a tarjeta y "Iniciar sesión" ahora es un botón.

| Antes (12/12/26, 5:33:32 a. m.) | Después (12/12/26, 5:48:31 a. m.) |
|---|---|
| ![Antes](antes/01-inicio.png) | ![Después](despues/01-inicio.png) |

## Iniciar sesión

Tarjeta centrada; campos y botón usan los controles comunes y el acento morado ULACIT.

| Antes (12/12/26, 5:33:33 a. m.) | Después (12/12/26, 5:48:32 a. m.) |
|---|---|
| ![Antes](antes/02-login.png) | ![Después](despues/02-login.png) |

## Admin: resumen

Antes era una grilla de enlaces. Ahora es un resumen con cifras reales (espacios libres, solicitudes, miembros, guardas), solicitudes por revisar y próximas invitaciones. Barra lateral fija con la sección actual marcada.

| Antes (12/12/26, 5:33:35 a. m.) | Después (12/12/26, 5:48:33 a. m.) |
|---|---|
| ![Antes](antes/03-admin.png) | ![Después](despues/03-admin.png) |

## Admin: invitaciones

La lista pasa a tabla con estado por color y el formulario queda fijo a la derecha. El tipo (individual o evento) es un control segmentado; los campos se agrupan por fecha y franja.

| Antes (12/12/26, 5:33:36 a. m.) | Después (12/12/26, 5:48:35 a. m.) |
|---|---|
| ![Antes](antes/04-invitaciones.png) | ![Después](despues/04-invitaciones.png) |

## Admin: detalle de invitación

Datos en una ficha ordenada, estado visible, enlace con botón de copiar y reservas en tabla con la placa resaltada. Cancelar pide confirmación.

| Antes (12/12/26, 5:33:39 a. m.) | Después (12/12/26, 5:48:36 a. m.) |
|---|---|
| ![Antes](antes/05-invitacion-detalle.png) | ![Después](despues/05-invitacion-detalle.png) |

## Admin: guardas

Tabla con estado y avisos ("Sin contraseña todavía") y el alta en un panel lateral. Desactivar pide confirmación y se distingue en rojo.

| Antes (12/12/26, 5:33:41 a. m.) | Después (12/12/26, 5:48:37 a. m.) |
|---|---|
| ![Antes](antes/06-guardas.png) | ![Después](despues/06-guardas.png) |

## Admin: miembros

Las solicitudes pendientes llevan contador y aprobar es la acción principal en morado. Los miembros pasan a tabla.

| Antes (12/12/26, 5:33:42 a. m.) | Después (12/12/26, 5:48:38 a. m.) |
|---|---|
| ![Antes](antes/07-miembros.png) | ![Después](despues/07-miembros.png) |

## Admin: parqueos y zonas

Tabla con zonas, cupos y estado; el alta de parqueo queda en el panel lateral.

| Antes (12/12/26, 5:33:43 a. m.) | Después (12/12/26, 5:48:39 a. m.) |
|---|---|
| ![Antes](antes/08-parqueos.png) | ![Después](despues/08-parqueos.png) |

## Admin: detalle de parqueo

Encabezado con estado y totales. Las zonas son filas desplegables con etiquetas (Reservable, Preferencial, Inactiva) y los tipos de usuario se marcan como chips.

| Antes (12/12/26, 5:33:45 a. m.) | Después (12/12/26, 5:48:40 a. m.) |
|---|---|
| ![Antes](antes/09-parqueo-detalle.png) | ![Después](despues/09-parqueo-detalle.png) |

## Admin: administradores

Tabla con el rol en insignia (super admin en morado) y el alta en el panel lateral.

| Antes (12/12/26, 5:33:46 a. m.) | Después (12/12/26, 5:48:41 a. m.) |
|---|---|
| ![Antes](antes/10-administradores.png) | ![Después](despues/10-administradores.png) |

## Admin en celular (invitaciones)

En pantallas chicas la barra lateral pasa a una barra superior con navegación deslizable y el formulario queda arriba de la lista.

| Antes (12/12/26, 5:33:49 a. m.) | Después (12/12/26, 5:48:44 a. m.) |
|---|---|
| ![Antes](antes/12-admin-movil.png) | ![Después](despues/12-admin-movil.png) |

