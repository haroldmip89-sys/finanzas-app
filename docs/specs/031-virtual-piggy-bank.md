# Alcancía virtual

Estado: hecha (migraciones 0015 y 0016 sin aplicar a Neon; falta tu revisión con sesión)

Referencias: spec 028a (Alcancía real y cierre del período), spec 030, `docs/GLOSSARY.md`, `docs/refactor-nextjs-neon.md`.

## Objetivo

Hoy la Alcancía es una **cuenta real**: apartar dinero es una transferencia a esa cuenta. Eso no sirve a quien cobra en la misma cuenta en la que quiere ahorrar. Esta spec agrega una **Alcancía virtual**: se aparta un importe **sin mover dinero entre cuentas**. Lo apartado se descuenta del dinero disponible, y se puede **liberar** cuando se quiera usar.

La persona elige cómo apartar su ahorro:

| Modo de la Alcancía | Dónde vive el dinero | Qué hace Reservar |
|---|---|---|
| **Cuenta real** (ya existe) | En una cuenta aparte | Una transferencia a esa cuenta |
| **Reserva virtual** (nuevo) | Sigue en tus cuentas | Anota que ese importe está apartado y lo saca del disponible |

El historial de cierres (modo B) funciona con cualquiera de los dos. Las metas respaldadas por la Alcancía (spec 028b) quedan fuera, pero se apoyarán en esto con más facilidad que en la cuenta real.

## Cómo funciona

- **Saldo de la Alcancía virtual** = lo reservado − lo liberado. No se guarda: se calcula sumando sus movimientos, así nunca puede contradecirlos.
- **Dinero disponible** = líquido − lo apartado en cuentas fuera del disponible − deuda de tarjetas − **saldo de la Alcancía virtual**. Todo sigue en céntimos enteros.
- **Reservar** no puede pasar del dinero disponible que haya en ese momento. **Liberar** no puede pasar del saldo de la Alcancía.
- **Si lo reservado supera tu dinero líquido** (por ejemplo, porque gastaste de la cuenta), no se bloquea nada: la tarjeta de la Alcancía muestra una nota "Lo reservado supera tu dinero líquido" y el disponible se muestra en negativo, como hoy con las deudas.
- **Cierre del período:** con la Alcancía virtual el cierre ofrece reservar igual que ahora, pero sin elegir cuenta de origen: guarda una reserva virtual en vez de una transferencia. El tope es el menor entre el balance positivo del período y el dinero disponible. Deshacer el último cierre elimina esa reserva, como hoy elimina la transferencia.
- **Cambiar de modo o apagar la Alcancía** con saldo virtual mayor que cero **se bloquea** con un mensaje: "Libera primero tus S/ X". Así no queda un descuento escondido en el disponible sin la Alcancía encendida.

## Pantallas

No hay rutas nuevas. Se modifican estas:

1. **`/piggy` (Ajustes → Alcancía):** dos tarjetas para elegir el modo ("Cuenta aparte" y "Reserva virtual"). Con la virtual no se pide cuenta. Debajo, la lista de los últimos 10 movimientos de la Alcancía virtual (reservas y liberaciones, con fecha y nota). El aviso de "esta cuenta recibe ingresos" solo se ve en el modo cuenta real.
2. **Tarjeta dorada en Ahorros → Cuentas:** la variante virtual muestra la etiqueta flotante "Alcancía", el texto "Reserva virtual", el saldo y dos botones: **Reservar** y **Liberar**. Sin menú de cuenta (no hay cuenta).
3. **Diálogo Reservar / Liberar:** el mismo diálogo (se extiende con una prop de modo, sin duplicarlo). En virtual no hay selector de cuenta; muestra "Disponible: S/ X" al reservar y "En tu Alcancía: S/ X" al liberar.
4. **Cierre del período y su detalle:** sin selector de cuenta de origen cuando la Alcancía es virtual; el detalle dice "Reservado (virtual)".
5. **Tarjeta de dinero disponible:** el desglose muestra la línea "Apartado en la Alcancía" con la suma de lo apartado, sea en cuenta real o virtual.

**Diseño:** el de la app (tarjetas redondeadas con `border-border`, tokens de color, 44 px de alto, el dorado ya existente). Cerditos pequeños y animados: con dinero al reservar, feliz al liberar, preocupado en la nota de "lo reservado supera tu dinero".

## Datos (migración `0015`, aplicar a Neon solo con tu OK explícito)

- **`user_settings`:** columna `piggy_kind` (`'account'` | `'virtual'`, por defecto `'account'`, con `CHECK`). El `CHECK` actual que exige cuenta con la Alcancía encendida pasa a exigirla solo en modo `account`, y en modo `virtual` exige que no haya cuenta. Las filas existentes quedan en `account`.
- **Tabla nueva `piggy_movements`:** `id`, `user_id`, `kind` (`'reserve'` | `'release'`, con `CHECK`), `amount_cents` (> 0), `date`, `note`, `closing_id` (opcional, clave compuesta con `user_id` hacia `period_closings`), `created_at`. Índice por (`user_id`, `date` desc). Sin `updated_at`: los movimientos no se editan, se corrigen con el contrario.
- **`period_closings`:** columna `reserved_virtual` (booleano, por defecto falso) y se ajustan los `CHECK` que hoy exigen transferencia y cuentas cuando hay reserva: con `reserved_virtual` verdadero la reserva no lleva transferencia ni cuentas. Restricción única (`id`, `user_id`) para la clave compuesta.
- **Borrado de cuenta (spec 026):** `piggy_movements` entra en la lista de tablas que se borran, antes de `period_closings`, y el test que recorre todas las tablas con `user_id` debe cubrirla.
- La migración solo relaja reglas y agrega columnas con valor por defecto: es compatible con el código desplegado antes.

## Código

- Módulo `piggy` (ya existe): servicio con `balance`, `reserveVirtual`, `release`, `movements`; `save` valida el cambio de modo. Acciones finas con `requireUserId()` primero y Zod. Hooks de saldo y movimientos con claves en `query-keys.ts` que invalidan cuentas, cierres y disponible.
- `computeAvailableMoney` recibe el saldo virtual como parámetro (puro, con prueba). Las pantallas que lo usan lo leen del hook.
- El servicio de cierres reutiliza el de la Alcancía; no se duplica la lógica de topes.
- Constantes de texto en `constants/piggy.ts`; nada de textos sueltos en el JSX.

## Preguntas antes de aprobar (con mi recomendación)

1. **Tope al reservar:** ¿no más que el dinero disponible (recomiendo) o sin tope?
2. **Cambiar o apagar con saldo virtual:** ¿bloquear hasta liberar (recomiendo) o liberar solo?
3. **Línea "Apartado en la Alcancía" en el dinero disponible:** ¿se muestra (recomiendo) o solo se descuenta?
4. **Lista de los últimos movimientos en `/piggy`:** ¿sí, 10 (recomiendo) o ninguna?
5. **Refactor de código existente** (regla del proyecto): `ReserveDialog` se **extiende con una prop de modo** en lugar de crear otro diálogo (recomiendo), y el servicio de cierres no se reescribe. ¿Se hace así o prefieres separar los diálogos?

## Alcance

- Incluye: modo virtual, movimientos, liberar, cierre con reserva virtual, aviso de reservado mayor al líquido, línea en el disponible, borrado de cuenta, preguntas frecuentes y glosario (la Alcancía virtual y Liberar) y documentación (`BRIEF`, `GLOSSARY`, `yupi-brand`).
- No incluye: metas respaldadas por la Alcancía (028b), reservas por categoría o por cuenta, intereses, editar movimientos ya guardados.

## Criterios de aceptación

- AC1: en `/piggy` se puede elegir el modo virtual sin elegir cuenta, y la tarjeta dorada de Ahorros muestra Reservar y Liberar.
- AC2: reservar descuenta del dinero disponible y no cambia ningún saldo de cuenta; liberar lo devuelve.
- AC3: no se puede reservar más que el disponible ni liberar más que el saldo, con mensaje claro y sin crear nada.
- AC4: el cierre del período con Alcancía virtual guarda una reserva sin transferencia, y deshacer el último cierre la elimina.
- AC5: cambiar de modo o apagar con saldo virtual > 0 se bloquea con "Libera primero tus S/ X".
- AC6: el dinero disponible incluye la línea de lo apartado y coincide con líquido − apartado en cuentas − deuda − saldo virtual.
- AC7: borrar la cuenta elimina los movimientos, y los datos de una persona no se mezclan con los de otra.
- AC8: lint, tests y build en verde; comprobado en 360, 768 y 1280 px, tema claro y oscuro.

## Tests requeridos

- Servicio con PGlite y migraciones reales: reservar, liberar, topes, saldo derivado, aislamiento entre personas, cambio de modo bloqueado, cierre virtual (guardar y deshacer) y las restricciones de la base (importe > 0, tipo válido, reserva virtual sin transferencia).
- `computeAvailableMoney` con saldo virtual (casos: cero, mayor que el líquido, con tarjetas).
- Componentes: página `/piggy` (elección de modo, lista de movimientos), tarjeta dorada virtual, diálogo en ambos modos, cierre sin selector de cuenta, línea del disponible.
- Test de borrado de cuenta con la tabla nueva y test de protección de acciones.

## Orden de implementación

1. Migración, esquema y servicio de movimientos con sus tests.
2. Cálculo del disponible y su línea en la tarjeta.
3. `/piggy`, tarjeta dorada y diálogo Reservar/Liberar.
4. Cierre del período con reserva virtual.
5. Borrado de cuenta, preguntas frecuentes, glosario, documentación y revisión en navegador.

## Decisiones aprobadas

- Aprobada por el usuario **con todas las recomendaciones**: tope al reservar = dinero disponible; cambiar o apagar con saldo virtual se bloquea hasta liberar; la línea "Apartado en la Alcancía" se muestra en el disponible; lista de 10 movimientos en `/piggy`; `ReserveDialog` se extiende con una prop de modo y el servicio de cierres no se reescribe.

## Notas de la implementación

- Migración `0015`: `piggy_kind` en `user_settings`, tabla `piggy_movements`, `reserved_virtual` en `period_closings` y los `CHECK` ajustados (la restricción única `(id, user_id)` de `period_closings` va antes de la llave compuesta que la usa). Migración `0016`: textos (glosario: "Alcancía virtual" y "Liberar", y se actualizan "Alcancía" y "Reservar"; preguntas frecuentes: una nueva).
- La línea del dinero disponible se muestra **aparte** ("Apartado en la Alcancía"), separada de "Reservado" (cuentas fuera del disponible), para no mezclar los dos orígenes.
- `useAvailableCents` (módulo `available-money`) calcula el disponible en el cliente con el saldo virtual; el servidor lo recalcula con `availableNow` dentro de la misma transacción antes de reservar.
- El servicio de cierres usa `createPiggyService` para el tope; no se reescribió. `ReserveDialog` se extendió con la prop `mode` ("account", "reserve", "release").
- Se quitó la validación de Zod que exigía cuenta de origen en el cierre: ahora la exige el servicio solo con la Alcancía de cuenta real.
- Cambio pedido después: el historial de movimientos de la Alcancía virtual **ya no está en `/piggy`**: se abre como un modal al tocar la tarjeta dorada (Ahorros → Cuentas) y muestra los **últimos 15** movimientos (antes 10). Con cuenta real no hay modal: sus movimientos son transacciones y transferencias de esa cuenta.
- Migración `0017`: preguntas frecuentes nuevas (cierre del período, deshacer un cierre, campana, movimientos de la Alcancía, color de cuenta, filtros y total, glosario, eliminar cuenta) y se actualizan la respuesta del dinero disponible y su término del glosario.
