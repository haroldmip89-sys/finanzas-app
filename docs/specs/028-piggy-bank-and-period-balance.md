# Alcancía real y cierre del balance del período

**Estado:** propuesta aprobada para especificación; pendiente de implementación  
**Fecha:** 21 de diciembre de 2026  
**Relacionado:** docs/GLOSSARY.md, BRIEF §§ 5, 6, 8 y 11, specs 005, 007, 008, 009a, 019 y 027.

## 1. Objetivo

Incorporar un flujo claro para que el usuario pueda reservar parte del resultado positivo de un período en una cuenta real, sin confundir el balance del período, los presupuestos, el saldo de las cuentas y el ahorro acumulado.

La solución principal elegida es la **Opción A: Alcancía respaldada por una cuenta real**. La **Opción C: modelo híbrido** queda documentada como una modalidad alternativa que podría habilitarse en el futuro mediante una configuración.

## 2. Decisiones aprobadas

1. La modalidad principal será la Opción A: una cuenta real existente será designada como cuenta Alcancía.
2. La sección/función Alcancía será opcional. Si el usuario la activa, deberá asignar obligatoriamente una cuenta real como Alcancía para completar la configuración.
3. No se creará un saldo virtual que duplique el dinero de las cuentas. El saldo de la Alcancía será el saldo real de la cuenta seleccionada.
4. El cierre del período mostrará un mensaje para revisar el balance y decidir cuánto reservar. No se ejecutarán transferencias automáticas sin confirmación.
5. El resultado del cierre podrá consultarse nuevamente desde un pequeño icono de notificaciones en la parte derecha de la cabecera.
6. Se conservará únicamente la notificación relacionada con el balance/cierre del período. No se añadirán notificaciones por completar el presupuesto mensual ni avisos repetitivos de progreso presupuestario.
7. La parte del balance que no se transfiera a la Alcancía se registrará como **Disponible sin reservar** en el historial del cierre. Es un dato histórico, no un saldo ni una cuenta adicional.
8. La configuración del día de inicio del período seguirá afectando exclusivamente al balance del período. No cambiará los presupuestos mensuales ni el acumulado mensual de gastos.

## 3. Glosario mínimo del flujo

Consultar docs/GLOSSARY.md para las definiciones completas.

- **Balance del período:** ingresos ordinarios menos gastos ordinarios del rango configurado.
- **Cuenta Alcancía:** cuenta real seleccionada por el usuario para mantener el ahorro apartado.
- **Reserva:** importe que se transfiere realmente a la cuenta Alcancía.
- **Disponible sin reservar:** parte del balance que no se transfiere; queda anotada en el historial.
- **Cierre del período:** registro de la revisión del balance y de la decisión del usuario.
- **Asignación a una meta:** distribución interna del ahorro ya existente en la Alcancía; no mueve dinero.
- **Calibración:** corrección excepcional del saldo de una cuenta, no un ingreso ni un gasto ordinario.

## 4. Modalidades

### 4.1. Opción A — Cuenta real como Alcancía (elegida)

La Alcancía utiliza una cuenta real de Yupi!. El usuario activa la función y selecciona una cuenta elegible existente.

Reglas:

- La selección de cuenta es obligatoria mientras la función esté activada.
- La cuenta debe representar dinero líquido y no puede ser una tarjeta de crédito.
- No se crea un segundo saldo virtual para la Alcancía.
- Reservar dinero significa crear una transferencia desde una cuenta de origen hacia la cuenta Alcancía.
- La transferencia debe validarse contra el saldo disponible real de la cuenta de origen. El balance positivo del período es una referencia para la decisión, no prueba de liquidez.
- La transferencia no cuenta como ingreso ni gasto y no modifica el balance del período.
- El saldo de la Alcancía se obtiene de los movimientos y saldo inicial de la cuenta seleccionada.
- Si el usuario desactiva la función, la cuenta conserva su saldo y sus movimientos. Desactivar la función no debe borrar, retirar ni mover dinero.

### 4.2. Opción C — Modelo híbrido (alternativa futura)

Esta modalidad se documenta para una posible configuración futura. Combina:

- Historial de balance y decisiones de reserva por período.
- Cuenta real Alcancía para el dinero que sí se transfiere.
- Registro de **Disponible sin reservar** para la parte que el usuario decide conservar sin transferir.

En el cierre, el usuario distribuye el balance positivo entre el importe que transfiere a la Alcancía y el importe que deja como disponible sin reservar. El historial explica ambas decisiones, pero solo la transferencia modifica saldos reales.

La Opción C no reemplaza la Opción A en esta entrega. Se podrá ofrecer más adelante como una modalidad seleccionable, sin cambiar el significado de los datos ni duplicar saldos.

## 5. Configuración de Alcancía

La configuración estará en Ajustes o en el área de Ahorros, según encaje con la navegación existente.

- Interruptor: **Usar Alcancía** (desactivado por defecto).
- Al activarlo, exigir la selección de una cuenta real elegible.
- Mostrar nombre de cuenta y saldo actual para que el usuario confirme la selección.
- Una cuenta no podrá ser simultáneamente una cuenta de crédito y la cuenta Alcancía.
- Si ya existen cierres o asignaciones asociados, cambiar la cuenta Alcancía deberá ser una operación explícita y segura; no debe reescribir transferencias históricas.
- Si la función está desactivada, no se muestra el flujo de cierre con transferencia a Alcancía.
- No crear una cuenta ficticia ni un balance paralelo.

## 6. Flujo de cierre del período

Al finalizar el período configurado, Yupi! presenta un mensaje discreto para revisar el resultado. El cierre requiere confirmación explícita.

Ejemplo:

- Ingresos: S/ 2,500
- Gastos: S/ 1,900
- Balance del período: **+S/ 600**
- Importe que desea reservar en Alcancía: **S/ 400**
- Disponible sin reservar: **S/ 200**

Al confirmar:

1. Validar que el balance sea positivo.
2. Validar que exista una cuenta Alcancía configurada.
3. El usuario elige la cuenta de origen elegible y el importe a transferir, sin superar el saldo disponible real de esa cuenta ni el balance positivo del período.
4. Crear la transferencia real desde la cuenta de origen a la cuenta Alcancía.
5. Guardar el registro de cierre con el rango, ingresos, gastos, balance calculado, importe transferido, cuenta de origen, cuenta Alcancía y disponible sin reservar.
6. Mostrar el resultado confirmado y permitir consultarlo después desde Notificaciones.

Si el balance es cero o negativo, mostrar el resultado y guardar el cierre si el usuario lo confirma, pero no ofrecer una transferencia de reserva positiva. Un déficit no debe descontarse automáticamente de la Alcancía. Si el usuario utiliza ahorros para cubrir gastos, debe registrarse el movimiento real correspondiente.

Si no hay suficiente saldo real en la cuenta de origen, no permitir confirmar una transferencia superior al saldo disponible. El usuario puede reservar una cantidad menor. No se debe forzar el balance del período como si fuera dinero líquido.

## 7. Historial y notificación

### Cabecera

Añadir un icono pequeño de campana/notificaciones en la parte derecha de la cabecera, respetando el diseño responsive y el estilo visual existente. Puede mostrar un indicador discreto cuando haya un cierre nuevo pendiente de revisar.

### Contenido

La bandeja conserva las notificaciones de balance/cierre del período para que el usuario pueda volver a consultarlas. Cada elemento debe permitir abrir el detalle del cierre correspondiente.

Se conserva solo esta clase de notificación:

- **Balance del período:** aviso de que el período terminó y el balance está listo para revisar, y confirmación/resumen de la decisión de reserva cuando corresponda.

No generar notificaciones por:

- Completar el presupuesto mensual.
- Alcanzar o no alcanzar límites de categorías.
- Aportes a metas.
- Movimientos ordinarios.
- Recordatorios repetitivos o notificaciones push.

La notificación no sustituye al historial de cierres: debe permitir volver al resumen aunque el aviso ya se haya leído.

## 8. Relación con metas de ahorro existentes (spec 019)

La lógica actual de metas registra aportes y retiros sin mover saldos. Para una evolución coherente con la Alcancía:

- El dinero total ahorrado debe permanecer respaldado por el saldo real de la cuenta Alcancía.
- Asignar S/ X a una meta será una distribución interna de parte del saldo de la Alcancía, no un nuevo aporte de dinero.
- La suma de asignaciones activas a metas no puede superar el saldo disponible de la Alcancía.
- La asignación a una meta no cambia el saldo total de la cuenta ni crea ingresos/gastos.
- Cuando se gaste dinero destinado a una meta, debe registrarse un gasto real desde la cuenta desde la que se pagó y reducirse la asignación de la meta. Si el dinero debe pasar primero de la Alcancía a otra cuenta, registrar la transferencia real.
- Los retiros actuales de metas no deben seguir simulando una salida de dinero sin un movimiento real. La migración de la semántica actual de aportes/retiros debe diseñarse antes de implementar esta integración.

No se debe implementar una doble contabilidad: el saldo de la cuenta Alcancía es el dinero real; las metas solo indican cómo está distribuido ese saldo.

## 9. Reglas financieras e integridad

1. Ingresos y gastos del período siguen calculándose con las fechas y reglas vigentes.
2. Las transferencias entre cuentas propias no alteran ingresos, gastos ni balance del período.
3. Los presupuestos mensuales conservan sus rangos actuales; no se recalculan según el día de inicio del período.
4. La cuenta Alcancía debe estar aislada por usuario como cualquier otra cuenta.
5. El cierre debe ser idempotente: no puede duplicar la transferencia si se reintenta la confirmación.
6. Un cierre confirmado debe poder auditarse y consultarse posteriormente.
7. Editar o revertir un cierre debe reconciliar de forma explícita la transferencia vinculada; nunca borrar o cambiar saldos silenciosamente.
8. Las operaciones de transferencia y registro de cierre deben ser atómicas o tener una estrategia de compensación segura.
9. Las cantidades se almacenan en céntimos enteros.
10. El saldo inicial y las calibraciones siguen teniendo su semántica propia; no se convierten en ingresos/gastos.
11. No inferir efectivo disponible únicamente desde el balance del período. Considerar saldos reales, deuda y obligaciones ya contabilizadas para evitar reservar dinero inexistente.

## 10. Fuera de alcance de esta entrega

- Implementar la Opción C como modalidad seleccionable.
- Automatizar transferencias sin confirmación.
- Notificaciones por presupuestos, metas o movimientos.
- Intereses, rendimientos o cuentas compartidas.
- Integración bancaria automática.
- Metas con reglas automáticas o aportes recurrentes.
- Rehacer la fórmula del dinero disponible o modificar el comportamiento de los presupuestos mensuales.

## 11. Criterios de aceptación

- AC1: la función Alcancía está desactivada por defecto y puede activarse desde configuración.
- AC2: al activarla, es obligatorio asignar una cuenta real elegible.
- AC3: no se crea un saldo virtual adicional ni una cuenta ficticia.
- AC4: el cierre presenta el balance del período y solicita confirmación antes de transferir.
- AC5: la cantidad transferida no supera el balance positivo ni el saldo disponible real de la cuenta de origen.
- AC6: la transferencia queda registrada como transferencia, sin alterar ingresos, gastos, presupuestos ni balance del período.
- AC7: el importe no transferido se guarda como Disponible sin reservar en el historial, sin alterar saldos.
- AC8: el cierre puede volver a consultarse desde el icono de notificaciones en la cabecera.
- AC9: solo se generan notificaciones de balance/cierre; no se notifican presupuestos completados.
- AC10: los cierres y transferencias son idempotentes y auditables.
- AC11: cambiar el día de inicio del período no modifica los presupuestos mensuales ni sus rangos.
- AC12: la Opción C queda documentada como alternativa futura, no implementada en esta entrega.

## 12. Orden sugerido de implementación

1. Revisar el modelo actual de cuentas, transferencias, períodos y metas.
2. Definir esquema de configuración Alcancía y registro de cierres.
3. Implementar la selección de cuenta y validaciones.
4. Implementar cierre confirmado y transferencia atómica/idempotente.
5. Añadir la bandeja de notificaciones de balance en la cabecera.
6. Diseñar migración de metas actuales a asignaciones respaldadas por Alcancía.
7. Añadir pruebas de servicios, reglas de saldo, idempotencia, permisos y estados de UI.
8. Ejecutar lint, tests y build y verificar la experiencia en móvil y escritorio.

**Nota:** esta especificación documenta decisiones y alcance. No implica que la funcionalidad ya esté implementada.
