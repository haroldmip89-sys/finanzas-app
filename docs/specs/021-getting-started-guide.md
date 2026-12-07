# Guía de primeros pasos

Estado: hecha (falta tu revisión con sesión)

## Objetivo

Explicar a una persona nueva **en qué orden usar Yupi!** sin darle mucha información de golpe. La guía vive en Ajustes y, mientras falten los pasos esenciales, una tarjeta corta en Inicio la lleva al siguiente paso.

Referencias: `docs/BRIEF.md`, specs 018d (Ajustes), 008 (presupuestos), 019 (metas), 007a-1 (tarjetas), 007 (calibración).

## El orden (propuesta del usuario)

**Esenciales (con ellos la app ya funciona):**

1. **Cuentas con su saldo inicial:** crea tus cuentas y escribe cuánto tienes en cada una.
2. **Categorías:** revisa las básicas y agrega las que quieras.
3. **Presupuesto del mes:** pon cuánto piensas gastar por categoría. Con esto ya está lista.

**Cada día:**

4. **Registrar gastos e ingresos:** anota lo que gastas y lo que ganas (o usa el resumen del día).

**Opcionales:**

5. **Metas de ahorro.**
6. **Tarjetas de crédito.**
7. **Calibrar el saldo o transferir entre cuentas.**

## Decisiones (con mi recomendación)

1. **Poca información a la vez.** Cada paso es una línea con su título, una frase y un botón "Ir a ..." que abre esa pantalla. Un toque en el paso muestra dos líneas más de detalle, y nada más. Los opcionales van plegados bajo "Cuando quieras".
2. **Dónde:** una entrada **"Primeros pasos"** en Ajustes, justo después de "Resumen semanal", y una **tarjeta "Empieza aquí"** en Inicio que solo aparece mientras falten pasos esenciales (muestra "2 de 3" y el botón del siguiente paso). Al completarlos desaparece sola.
3. **El progreso se calcula solo, sin guardar nada nuevo:** cada paso esencial se marca "Hecho" según los datos que ya existen: al menos una cuenta con saldo, un presupuesto en el mes actual y al menos un movimiento. Las categorías básicas ya vienen creadas, así que ese paso es de lectura ("Ya tienes estas; agrega las tuyas") y no bloquea el avance.
4. **Los opcionales no cuentan** para el avance ni se reclaman: solo se explican y se enlazan.
5. **Tono calmado:** sin urgencia ni culpa. Al completar los esenciales, la mascota celebrando y un mensaje corto.
6. **"Ahora no":** la tarjeta de Inicio se puede ocultar y vuelve a salir al abrir la guía; se recuerda por dispositivo.

## Alcance

- Incluye: página `/guide` ("Primeros pasos") con `metadata`, `loading.tsx`, `error.tsx` y `robots`; entrada en Ajustes; tarjeta en Inicio; función pura que calcula el estado de cada paso; hook con los datos existentes (cuentas, presupuestos del mes, movimientos); constantes de textos; tests.
- No incluye: tutorial paso a paso con pantallas superpuestas, vídeos, correos o notificaciones, ni datos nuevos en la base (sin migración).

## Reglas

- Textos y límites en `constants/`; colores con tokens; el estado ("Hecho") también va en texto, no solo en color o icono.
- Sin consultas nuevas: se reutilizan los hooks de cuentas, presupuestos y movimientos.
- Accesible: lista ordenada, pasos que se abren con teclado, objetivos de 44 px.

## Archivos (previstos)

- `src/modules/getting-started/`: `constants/`, `steps.ts` (definición de los pasos), `get-started-progress.ts` (+ test), `hooks/use-get-started.ts`, `components/` (`guide-page`, `guide-step`, `get-started-card`).
- `src/app/(app)/guide/{page,loading,error}.tsx`, `src/app/robots.ts`.
- `src/modules/settings/settings-items.ts` (entrada, después de "Resumen semanal"), `src/modules/dashboard/components/dashboard-page.tsx` (tarjeta), `src/modules/shell/nav-items.ts` (`matches` de Ajustes).
- `docs/BRIEF.md`.

## Criterios de aceptación

- AC1: la guía muestra 3 pasos esenciales, el paso diario y 3 opcionales plegados, con una frase por paso.
- AC2: cada paso esencial se marca "Hecho" solo cuando hay datos que lo cumplen, y el botón lleva a la pantalla correcta.
- AC3: la tarjeta de Inicio aparece mientras falte algún esencial, muestra el avance y el siguiente paso, y desaparece al completarlos.
- AC4: "Ahora no" oculta la tarjeta en ese dispositivo sin tocar la base de datos.
- AC5: se ve bien a 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal; hay estados de carga y de error con "Reintentar".
- AC6: `npm run lint`, `npm run test` y `npm run build` pasan.

## Tests requeridos

- Función de progreso: sin datos, con cuentas, con presupuesto del mes, con movimientos, todo completo, y que un presupuesto de otro mes no cuente.
- Página: pasos, estado "Hecho", opcionales plegados, enlaces, carga y error.
- Tarjeta de Inicio: aparece, avanza, desaparece y se oculta con "Ahora no".

## Decisiones por aprobar

1. Guía en Ajustes más tarjeta en Inicio (recomendado).
2. Tres esenciales y el registro diario aparte; opcionales plegados (recomendado).
3. Categorías como paso de lectura que no bloquea (recomendado).

Esta spec no se implementa hasta que se apruebe.

## Notas de implementación

- Módulo `src/modules/getting-started/`: pasos (`steps.ts`), progreso puro (`get-started-progress.ts`), hook `useGetStarted` (reutiliza cuentas, presupuestos del mes y el total de movimientos: sin consultas ni datos nuevos), página `/guide`, tarjeta "Empieza aquí" en Inicio y entrada "Primeros pasos" en Ajustes (segunda, tras "Resumen semanal").
- **Qué cuenta para el avance:** solo las cuentas con saldo y el presupuesto del mes (por eso se muestra "x de 2 pasos"). Las categorías son un paso de lectura y el registro diario se marca "Hecho" si ya hay movimientos, pero ninguno bloquea.
- La tarjeta no se muestra mientras carga ni si hay un error, para no estorbar a las cifras reales. "Ahora no" se recuerda en el dispositivo (`localStorage`) y la tarjeta vuelve al abrir la guía.
- Al completar lo esencial, la guía muestra a Yupi celebrando (sin confetti).

## Ajuste posterior (diciembre 2026)

El paso "Revisa tus categorías" ahora **se marca "Hecho" solo**: las categorías básicas vienen con la app, así que nadie tiene que agregar una para avanzar. Cuenta para el avance (se muestra "x de 3 pasos": cuentas con saldo, categorías y presupuesto del mes) y solo vuelve a pedirse si la persona se queda sin categorías activas.

## Ajuste posterior 2 (diciembre 2026)

Los pasos **opcionales** se marcan **a mano**: al abrir uno aparece "Marcar como hecho" (y "Quitar la marca"). La marca se guarda en el dispositivo (`localStorage`), no en la base de datos, y nunca cuenta para el avance de los pasos esenciales. Los pasos esenciales no tienen ese botón: se marcan solos con los datos.
