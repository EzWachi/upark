# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Administradores y super admin de ULACIT**: trabajan desde escritorio, en oficina. Aprueban miembros, crean guardas, generan invitaciones para visitas y eventos y configuran parqueos, zonas y cupos.
- **Guardas**: registran entradas y salidas en la caseta, con el lector QR o la placa.
- **Miembros** (estudiantes, profesores, funcionarios): consultan disponibilidad y gestionan su cuenta y vehículos.
- **Visitantes**: llegan con un enlace de invitación y reservan un espacio.
- **Público general**: consulta en la página de inicio dónde hay espacio.

## Product Purpose

Gestionar y consultar los parqueos de ULACIT: disponibilidad en tiempo real, control de entradas y salidas y reservas para visitas. Proyecto del curso 16-0629 Metodologías Ágiles, con entrega final el 2026-12-19.

## Operating Context

El admin se usa sobre todo en escritorio. Las tareas frecuentes son aprobar solicitudes, crear invitaciones y revisar sus reservas. Configurar parqueos y zonas es poco frecuente y solo lo hace el super admin. Los guardas usan la app en la caseta.

## Capabilities and Constraints

Next.js 16 (App Router), React 19, Tailwind 4, Prisma/PostgreSQL. Roles: miembro, guarda, admin, super_admin. Toda la interfaz va en español. Hay 41 casos de uso documentados en `docs/casos-de-uso/`.

## Brand Commitments

- Morado ULACIT (el `--mapa-ulacit` del mapa) como color de acento.
- El mapa del campus y el semáforo de ocupación (libre / llenándose / lleno) de la página pública se conservan.

## Product Principles

1. El admin es una herramienta: se debe escanear rápido y las acciones tienen que ser obvias.
2. Las acciones destructivas (desactivar, cancelar, quitar rol) se distinguen a primera vista de las demás.
3. Un mismo vocabulario visual en todas las pantallas y roles.
