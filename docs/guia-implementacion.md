# Guía de implementación de UPark

Cómo instalar, publicar y poner en marcha UPark en los parqueos de ULACIT. La parte A es técnica y la sigue quien administre el sistema. La parte B es el plan para implantarlo en la universidad: piloto, capacitación, contingencias y datos personales.

[Volver al README](../README.md) · [Estado del proyecto](estado-del-proyecto.md) · [Casos de uso](casos-de-uso/README.md) · [Reglas de negocio](reglas-de-negocio.md)

---

## Parte A. Implementación técnica

### A1. Requisitos

| Qué | Detalle |
|---|---|
| Código | Repositorio `EzWachi/upark` en GitHub (privado; pedir acceso) |
| Node.js | 22 o superior, con npm |
| Base de datos | PostgreSQL 16. En local, una base propia; en producción, Supabase o Neon (plan gratuito para el piloto) |
| Hospedaje | Cuenta de Vercel enlazada a GitHub |
| Correo | Cuenta de Resend y un dominio o subdominio donde se puedan crear registros DNS (por ejemplo `upark.ulacit.ac.cr`) |
| Teléfono del guarda | Android de gama media con cámara trasera con enfoque automático, navegador actualizado, funda, cargador y batería externa de 10 000 mAh. Uno por acceso |
| Red en los accesos | Wi‑Fi de la universidad o datos móviles 4G. La cámara solo funciona con HTTPS, que Vercel da por defecto |

### A2. Instalación local (desarrollo y pruebas)

```bash
git clone https://github.com/EzWachi/upark.git
cd upark
npm install                 # también genera el cliente de Prisma
cp .env.example .env        # y completar las variables (A3)
npx prisma migrate dev      # crea las tablas
npx prisma db seed          # super admin y parqueos de ejemplo P1 a P5
npm run dev                 # http://localhost:3000
```

Antes de cada cambio: `npm test` (pruebas de las reglas de negocio), `npm run lint` y `npm run build`. El CI de GitHub corre los tres en cada pull request.

### A3. Variables de entorno

| Variable | Para qué | Valor en producción |
|---|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL | URL del pooler de Supabase o Neon. Si UPark comparte la base con otro sistema, agregar `?schema=upark` |
| `AUTH_SECRET` | Firma de las sesiones | Generar con `npx auth secret`. Uno distinto por ambiente; nunca se sube al repositorio |
| `SUPERADMIN_CORREO` y `SUPERADMIN_PASSWORD` | Primer super admin, lo crea el seed | Correo del responsable de TI y una contraseña larga. Cambiarla al primer ingreso |
| `RESEND_API_KEY` | Envío de correos (CU-38) | Clave de Resend, empieza con `re_`. Sin ella los correos solo se imprimen en la consola |
| `CORREO_REMITENTE` | Remitente | `UPark <no-responder@dominio-verificado>` |
| `APP_URL` | Base de los enlaces de los correos | La URL pública, por ejemplo `https://upark.vercel.app` |
| `DOMINIOS_INSTITUCIONALES` | Correos aceptados en el registro de miembros (RN-11) | `ulacit.ed.cr,ulacit.ac.cr`. Vacío acepta cualquier correo: solo para demos y pruebas |

### A4. Base de datos en la nube

1. Crear el proyecto en Supabase (o Neon) en la región más cercana (Estados Unidos, este).
2. Copiar dos URL: la **directa** (puerto 5432), para las migraciones, y la del **pooler** (puerto 6543 en Supabase), para la aplicación.
3. Aplicar las migraciones y crear el super admin desde una computadora con el código, usando la URL directa:

   ```bash
   DATABASE_URL="<url directa>" npx prisma migrate deploy
   DATABASE_URL="<url directa>" SUPERADMIN_CORREO="..." SUPERADMIN_PASSWORD="..." npx prisma db seed
   ```

4. `migrate deploy` solo aplica migraciones versionadas del repositorio. Nunca usar `migrate dev` ni `db push` contra producción.

La migración inicial crea el índice único parcial que impide que una placa esté dentro dos veces (RN-01). Si se restaura la base desde un respaldo, verificar que el índice siga ahí.

### A5. Despliegue en Vercel

1. En Vercel: **Add New → Project** e importar `EzWachi/upark`. Vercel reconoce Next.js; no hace falta cambiar el comando de build.
2. Cargar las variables de A3 en **Settings → Environment Variables** para Production (y Preview si se quiere probar cada pull request con una base aparte).
3. Desplegar. Cada fusión a `main` publica una nueva versión; cada pull request genera una vista previa con su propia URL.
4. Poner la URL final en `APP_URL` y volver a desplegar, para que los enlaces de los correos apunten a ella.
5. (Opcional) Asignar un dominio propio en **Settings → Domains**, por ejemplo un subdominio de ULACIT.

El plan Hobby de Vercel es de uso no comercial: sirve para el piloto académico. Si la universidad adopta UPark, pasar al plan Pro o a la infraestructura de ULACIT (cualquier servidor con Node.js 22 corre `npm run build && npm start`).

### A6. Correo con Resend

Sin dominio verificado, Resend solo entrega al correo dueño de la cuenta; a cualquier otra dirección responde 403 y el registro de miembros se queda sin verificación.

1. En Resend: **Domains → Add domain** con el dominio o subdominio elegido.
2. Crear en el DNS los registros que Resend indica (SPF, DKIM y, recomendado, DMARC) y esperar a que el dominio quede **Verified**.
3. Crear una API key con permiso de envío y ponerla en `RESEND_API_KEY`; poner el remitente en `CORREO_REMITENTE`.
4. Probar con un registro real. Si un correo falla, la pantalla avisa y ofrece reenviarlo (CU-38); el detalle queda en los logs de Vercel.

### A7. Carga inicial de datos

Todo se hace desde la aplicación, sin tocar código:

1. **Super admin → Parqueos y zonas:** crear los parqueos reales, y en cada uno sus zonas con los tipos de persona permitidos, si es preferencial (Ley 7600), si es reservable para visitas y los cupos por tamaño (moto, sedán, SUV, grande). Desactivar o renombrar los parqueos de ejemplo P1 a P5.
2. **Super admin → Administradores:** agregar a las personas de la administración. Les llega un enlace para definir su contraseña, válido por 72 horas.
3. **Admin → Guardas:** agregar a cada guarda. El mismo enlace de acceso; se puede reenviar si vence.
4. **Miembros:** se registran solos con su correo institucional y el admin los aprueba en **Miembros**.

Datos que se deben pedir a la administración antes de cargar: parqueos, zonas y cupos por tamaño; qué zonas corresponden a cada tipo de persona; cuáles son preferenciales y cuáles para visitas; los dominios de correo institucional.

### A8. Verificación después de publicar

- [ ] La página de inicio muestra los parqueos y la disponibilidad sin iniciar sesión.
- [ ] Un registro con correo institucional recibe el correo de verificación.
- [ ] El admin aprueba la cuenta y el miembro ve su tarjeta virtual con QR.
- [ ] En el teléfono del guarda, por HTTPS, la cámara lee el QR y registra la entrada; la disponibilidad baja en el inicio en menos de 30 segundos.
- [ ] La salida, la búsqueda por placa y la fila funcionan.
- [ ] Una invitación genera el enlace, la visita reserva y recibe su QR, y el guarda la deja entrar dentro de la ventana (15 minutos antes a 30 después del inicio).
- [ ] **Reporte de ocupación** muestra los movimientos del día.

### A9. Respaldos y restauración

- Supabase y Neon hacen respaldos diarios automáticos (la retención depende del plan; en el gratuito es corta). En producción, activar la recuperación a un punto en el tiempo del plan pago.
- Además, un respaldo propio semanal, guardado fuera del proveedor y con acceso restringido:

  ```bash
  pg_dump "<url directa>" --format=custom --file=upark-AAAA-MM-DD.dump
  ```

- Restaurar en una base nueva, nunca encima de producción, y cambiar `DATABASE_URL` cuando esté verificada:

  ```bash
  pg_restore --dbname="<url de la base nueva>" --no-owner upark-AAAA-MM-DD.dump
  ```

- Probar una restauración al menos una vez por cuatrimestre.

### A10. Mantenimiento

- **Cambios al código:** una rama y un pull request por cambio; se fusiona solo con el CI en verde. Vercel publica al fusionar y permite volver a la versión anterior con un clic (**Deployments → Promote**).
- **Cambios a la base:** siempre como migración versionada (`npx prisma migrate dev` en local, `migrate deploy` en producción, antes de publicar el código que la usa).
- **Seguridad:** revisar `npm audit` y los avisos de Next.js cada mes; actualizar en una rama aparte. Rotar `AUTH_SECRET` (cierra todas las sesiones) y la clave de Resend si alguien con acceso deja el equipo.
- **Retención:** mientras no esté CU-40 (borrado automático a los 90 días), el responsable de datos borra cada mes los datos personales de los movimientos cerrados con más de 90 días.

### A11. Problemas frecuentes

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| La cámara no abre en el teléfono del guarda | La página no está en HTTPS, o el navegador no tiene permiso de cámara | Usar la URL de Vercel; en el navegador, permitir la cámara para el sitio. Mientras tanto, entrada manual o con el código corto |
| No llegan los correos | Dominio sin verificar en Resend, clave inválida o remitente de otro dominio | Revisar A6 y los logs de Vercel; reenviar desde la pantalla |
| "No se pudo conectar a la base" | `DATABASE_URL` mal copiada o base pausada (los planes gratuitos se pausan por inactividad) | Revisar la variable y reactivar el proyecto en Supabase o Neon |
| El conteo de un parqueo no cuadra | Salidas que no se registraron | El guarda anula el registro con su motivo (CU-18); queda en la auditoría |
| Un guarda no puede entrar | Enlace de acceso vencido (72 horas) o cuenta desactivada | El admin lo reenvía o reactiva en **Guardas** |

---

## Parte B. Implantación en ULACIT

### B1. Estrategia: piloto y ampliación por fases

UPark no se enciende en todos los parqueos a la vez. Se valida en uno, se ajusta y luego se amplía, con el papel como respaldo durante la transición.

| Fase | Duración | Qué se hace | Cuándo se pasa a la siguiente |
|---|---|---|---|
| 0. Preparación | 2 semanas | Confirmar datos de parqueos y zonas, verificar el dominio de correo, comprar teléfonos y baterías, cargar datos (A7), capacitar a guardas y admins | Checklist A8 completo en producción |
| 1. Piloto | 4 semanas | Un parqueo (el de mayor rotación) con UPark y la bitácora de papel en paralelo. Registro de miembros abierto a toda la comunidad | Menos de 5 % de entradas registradas solo en papel, sin incidentes graves, guardas de acuerdo |
| 2. Ampliación | 4 semanas | Los demás parqueos, uno o dos por semana. El papel queda solo como contingencia (B5) | Todos los accesos operando con UPark |
| 3. Operación | Continua | Reporte de ocupación mensual a la administración, soporte y mejoras del backlog (CU-19, CU-20, CU-29, CU-40) | Revisión cada cuatrimestre |

### B2. Responsables

| Rol | Quién | Qué hace |
|---|---|---|
| Patrocinador | Administración de ULACIT | Aprueba el piloto, define reglas de uso y recibe los reportes |
| Responsable técnico | TI de ULACIT (o el equipo del proyecto durante el piloto) | Partes A4 a A11: despliegue, respaldos, accesos y actualizaciones |
| Super admin | Una persona de la administración | Parqueos, zonas, cupos y administradores |
| Admin | Personal administrativo | Aprueba miembros, gestiona guardas, crea invitaciones |
| Guardas | Personal de seguridad | Operan el acceso con el teléfono |
| Responsable de datos | Designado por la administración | Vela por la Ley 8968 (B6) y atiende solicitudes de las personas |

### B3. Capacitación por rol

Sesiones cortas y prácticas, con el sistema real en el teléfono que se va a usar. Cada rol recibe una guía rápida de una página (anexo).

| Rol | Duración | Contenido |
|---|---|---|
| Guardas | 45 minutos, en el acceso | Iniciar sesión y elegir el parqueo del turno; entrada por QR, por código corto y manual; salida; buscar una placa; actualizar la fila; anular un registro equivocado; qué hacer si se cae la red (B5) |
| Admins | 1 hora | Aprobar y rechazar miembros; agregar guardas y reenviar accesos; crear invitaciones individuales y de evento; cancelar; leer el reporte de ocupación |
| Super admin | 1 hora | Lo de admin, más parqueos, zonas, cupos y administradores |
| Comunidad | Sin sesión | Correo institucional y publicación en MyULACIT con el enlace, la guía del miembro y un video de 2 minutos; rótulos con QR en cada acceso que llevan a la disponibilidad |

Durante la primera semana del piloto, una persona del equipo acompaña a los guardas en las horas pico (7:00 a 9:00 y 17:00 a 19:00).

### B4. Comunicación

- Antes del piloto: aviso a la comunidad con qué cambia, cómo registrarse y desde cuándo.
- Durante el piloto: rótulos en el acceso ("Muestre su QR de UPark"); los guardas siguen recibiendo a quien no tenga cuenta con la entrada manual.
- Al cerrar cada fase: resumen a la administración con el reporte de ocupación y los tiempos medidos.

### B5. Contingencia: el papel como respaldo

UPark necesita internet en el acceso. Si se cae la red, el teléfono o la aplicación:

1. El guarda pasa a la bitácora de papel de respaldo (placa, nombre, hora, entrada o salida) que se mantiene en cada acceso.
2. Al volver el servicio, registra en UPark los vehículos que siguen dentro, con entrada manual, y anota en el papel que ya se pasaron. (El registro diferido con la hora real es CU-20, en el backlog.)
3. Las salidas que ocurrieron sin sistema se corrigen anulando el movimiento con el motivo "salida sin sistema" (CU-18).
4. El responsable técnico revisa la causa y la anota en la bitácora de incidentes.

La batería externa cubre un turno completo. Con dos caídas de red por semana en un mismo acceso, se evalúa un punto de Wi‑Fi dedicado.

### B6. Datos personales (Ley n.º 8968)

- **Consentimiento informado:** el registro de miembros y la reserva de visitas exigen aceptar el tratamiento de datos (RN-19), con el aviso de qué se guarda, para qué y por cuánto tiempo.
- **Mínimo necesario:** placa, nombre, identificación, tamaño del vehículo y horas de entrada y salida. Nada más.
- **Acceso por rol:** el público y los miembros solo ven cupos; placas y nombres solo los ven guardas y administradores (RN-15). Cada acción del servidor verifica el rol.
- **QR sin datos personales:** el código lleva un token opaco (RN-13).
- **Retención:** 90 días para los movimientos cerrados; después se borran sus datos personales y queda solo el conteo para el reporte (CU-40; mientras no esté, se hace a mano, ver A10).
- **Derechos de las personas:** acceso, rectificación y supresión se piden al responsable de datos por el correo de soporte; respuesta en 5 días hábiles como máximo.
- **Trazabilidad:** nada se borra en la operación; las anulaciones guardan quién, cuándo y por qué (RN-16).
- **Proveedores:** Vercel, Supabase o Neon y Resend guardan datos fuera del país. La administración debe revisarlo con su asesoría legal antes de la operación definitiva, o mover la base a infraestructura de ULACIT.

### B7. Soporte

| Nivel | Quién | Atiende |
|---|---|---|
| 1 | Admin de turno | Cuentas, contraseñas, accesos de guardas, dudas de uso |
| 2 | Responsable técnico | Fallas de la aplicación, correo o base de datos |
| 3 | Equipo de desarrollo (durante el piloto) | Errores de código y cambios |

Un correo de soporte único (por ejemplo `upark@ulacit.ac.cr`) y, en el piloto, un grupo de WhatsApp con los guardas para avisar caídas en el momento.

### B8. Indicadores para evaluar la implantación

| Indicador | Fuente | Meta del piloto |
|---|---|---|
| Tiempo de registro de una entrada | Prueba comparativa papel vs UPark | No mayor que con papel |
| Tiempo para localizar una placa | Prueba comparativa | De minutos a segundos |
| Entradas registradas solo en papel | Bitácora de respaldo vs UPark | Menos de 5 % |
| Miembros registrados y aprobados | Panel de administración | 30 % de la comunidad que llega en vehículo, al final del piloto |
| Ocupación por zona y franja | Reporte de ocupación (CU-28) | Disponible cada mes para la administración |
| Conductores que consultan antes de llegar | Encuesta | Línea base al inicio y medición al cierre del piloto |

---

## Anexo. Guías rápidas por rol

### Guarda

1. Entra a UPark en el teléfono con tu correo y contraseña. Elige el parqueo de tu turno.
2. **Entrada con QR:** en *Entrada con tarjeta o reserva*, toca *Escanear QR*, apunta al QR del conductor, confirma la placa y toca *Registrar entrada*.
3. **Sin QR:** escribe el código corto de la tarjeta, o usa *Entrada manual* (placa, nombre, identificación y tamaño).
4. **Salida:** busca la placa en la lista *Dentro* y toca *Salida*.
5. **Fila:** en *Vehículos en fila*, usa + y − para indicar cuántos esperan; se publica en el inicio.
6. **Error:** toca *Anular* y escribe el motivo. No se borra nada.
7. **Sin internet:** usa la bitácora de papel y pásala a UPark cuando vuelva la red.

### Miembro (estudiante, profesor o funcionario)

1. Regístrate con tu correo institucional y confirma el correo.
2. Espera la aprobación de la administración (te llega un aviso).
3. En *Mi cuenta*, agrega tus vehículos.
4. Al llegar, muestra tu tarjeta virtual (QR o código corto) al guarda.
5. Antes de salir de casa, revisa en el inicio qué parqueo tiene espacio.

### Visita

1. Abre el enlace de la invitación que te enviaron.
2. Llena tus datos y los del vehículo, y acepta el tratamiento de datos.
3. Guarda el QR de la reserva (también te llega el enlace por correo).
4. Preséntalo al guarda entre 15 minutos antes y 30 minutos después de la hora.

### Administración

1. **Miembros:** aprueba o rechaza las solicitudes pendientes.
2. **Guardas:** agrégalos y reenvía el acceso si se les venció el enlace.
3. **Invitaciones:** individual (una persona) o de evento (varios cupos), con fecha, horario, zona y cierre de inscripción. Comparte el enlace.
4. **Reporte de ocupación:** elige el rango de fechas y revisa en qué horas se llena cada zona.
