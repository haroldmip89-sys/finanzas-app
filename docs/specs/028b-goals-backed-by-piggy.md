# Metas respaldadas por la Alcancía (028b)

Estado: hecha (migraciones 0018 y 0019 sin aplicar a Neon; falta tu revisión con sesión)

Referencias: spec 019 (metas simples), 028a (Alcancía y cierre del período), 031 (Alcancía virtual), `docs/GLOSSARY.md`, `docs/refactor-nextjs-neon.md`.

## Objetivo

Hoy una meta es un **registro aparte**: sus aportes no mueven dinero ni descuentan de nada, y no tienen tope. Eso se mantiene. Esta spec agrega una forma **opcional** de aportar **con dinero de la Alcancía**: la persona toma lo que tiene libre en su Alcancía y lo asigna a una meta, sin que el dinero deje de estar apartado.

- **Aporte normal** (como hoy): sin tope, sin tocar la Alcancía.
- **Aporte desde la Alcancía** (nuevo): no puede pasar de lo que la Alcancía tiene **libre**.

## Cómo funciona

- Una Alcancía tiene un **total** (en modo virtual, lo reservado menos lo liberado; en modo cuenta real, el saldo de esa cuenta), un monto **en metas** y un monto **libre**:
  - **En metas** = suma de los aportes de metas marcados "desde la Alcancía" (los retiros restan), solo de metas que no están archivadas.
  - **Libre** = total − en metas.
- Aportar desde la Alcancía **no cambia el total ni el dinero disponible**: el dinero ya estaba apartado y solo cambia a qué está asignado. Por eso no hay ninguna transferencia ni movimiento de cuentas.
- **Reservar** suma al total. **Liberar** (virtual) solo puede sacar lo **libre**: lo asignado a metas no se puede liberar sin retirarlo antes de la meta.
- **Retirar de una meta** dinero que vino de la Alcancía lo devuelve a lo **libre**. Un retiro que no vino de la Alcancía no la toca (como hoy).
- **Archivar una meta** devuelve a lo libre lo que tenía asignado; no queda dinero atrapado. Eliminar una meta sigue permitido solo si no tiene aportes.
- **Apagar la Alcancía o cambiar de modo** con dinero asignado a metas se bloquea: "Retira primero lo que aportaste a tus metas desde la Alcancía".
- Si el total baja de lo asignado (por ejemplo, gastaste de la cuenta Alcancía), no se bloquea nada: la tarjeta muestra la nota "Lo asignado a tus metas supera el dinero de la Alcancía".
- **Cierre del período:** no cambia; reservar suma al total como siempre.

## Pantallas

No hay rutas nuevas.

1. **Aportar a una meta** (el diálogo que ya existe, extendido con una opción): "De dónde sale", con dos botones: **Desde la Alcancía** (muestra "Libre: S/ X") y **Sin descontar de la Alcancía**. Solo aparece si la Alcancía está encendida y hay algo libre. Al retirar, la opción es **Devolver a la Alcancía** o **Solo registrar el retiro**.
2. **Tarjeta y detalle de la meta:** muestran cuánto del avance viene de la Alcancía ("De tu Alcancía: S/ X"). Los aportes de la lista llevan una marca pequeña con el cerdito.
3. **Tarjeta dorada de la Alcancía:** muestra el total, "En metas" y "Libre". El diálogo de movimientos (clic en la tarjeta) incluye los aportes a metas como filas "A la meta Vacaciones".
4. **Diálogo Reservar / Liberar:** el tope de Liberar es lo libre y el texto lo dice.

**Diseño:** el de la app (tarjetas `border-border`, solo tokens, 44 px, el dorado ya existente). Cerditos pequeños y animados: con dinero al aportar desde la Alcancía, celebrando cuando la meta se logra con ese aporte, preocupado en la nota de "lo asignado supera el dinero".

## Datos (migración nueva, aplicar a Neon solo con tu OK explícito)

- **`goal_contributions`:** columna `from_piggy` (booleano, por defecto falso). Es aditiva y compatible con el código desplegado: los aportes existentes quedan como "sin descontar".
- Lo asignado y lo libre **no se guardan**: se calculan sumando los aportes marcados, para que nunca contradigan al detalle.
- Borrado de cuenta (spec 026): no hay tabla nueva, así que no cambia.

## Código

- Servicio de metas (`goals.service`): `contribute`, `updateContribution` y `removeContribution` aceptan `fromPiggy` y validan contra lo libre dentro de la misma transacción. El cálculo de lo libre vive en el servicio de la Alcancía (`piggyService.free`), que el de metas reutiliza; no se duplica.
- `piggyService.release` y `save` consultan lo asignado a metas para los topes y los bloqueos.
- Hooks en `piggy/hooks` para el total, lo asignado y lo libre; las claves de consulta de metas y de la Alcancía se invalidan entre sí.
- Constantes de texto en `constants/`; nada suelto en el JSX.

## Preguntas antes de aprobar (con mi recomendación)

1. **Modelo:** ¿una marca `from_piggy` en cada aporte (recomiendo, sin movimientos nuevos ni cambios en el dinero disponible) o un movimiento propio de la Alcancía por cada aporte?
2. **Opción por defecto en Aportar:** ¿"Desde la Alcancía" cuando hay algo libre (recomiendo) o "Sin descontar" como hoy?
3. **Archivar una meta con dinero asignado:** ¿devuelve a lo libre (recomiendo) o se bloquea hasta retirar?
4. **Apagar la Alcancía con dinero en metas:** ¿bloquear (recomiendo) o devolverlo todo solo?
5. **Aportes sin la Alcancía:** ¿siguen sin tope (recomiendo, como hoy)?
6. **Refactor de código existente** (regla del proyecto): el diálogo de aportes se **extiende con la opción** en vez de crear otro (recomiendo), y no se reescribe el servicio de metas. ¿Se hace así o prefieres otra cosa?

## Alcance

- Incluye: marca de origen en aportes y retiros, topes, bloqueos, tarjeta y detalle de la meta, tarjeta de la Alcancía con "En metas" y "Libre", movimientos con las metas, preguntas frecuentes, glosario y documentación (`BRIEF`, `GLOSSARY`, `yupi-brand`).
- No incluye: gastar dinero de una meta directamente, reparto automático entre metas, intereses, transferencias por aporte, cambiar los aportes normales ni sus reglas actuales.

## Criterios de aceptación

- AC1: un aporte desde la Alcancía no puede pasar de lo libre, con mensaje claro y sin crear nada; un aporte normal sigue sin tope.
- AC2: aportar desde la Alcancía no cambia el total de la Alcancía ni el dinero disponible; solo cambian "En metas" y "Libre".
- AC3: Liberar no puede sacar lo asignado a metas, y retirar de la meta lo devuelve a lo libre.
- AC4: archivar una meta devuelve a lo libre su parte; reactivarla no la vuelve a asignar sola.
- AC5: apagar la Alcancía o cambiar de modo con dinero en metas se bloquea con un mensaje claro.
- AC6: la tarjeta y el detalle de la meta muestran cuánto viene de la Alcancía, y los datos de una persona no se mezclan con los de otra.
- AC7: los aportes existentes se ven igual que antes (sin la marca).
- AC8: lint, tests y build en verde; comprobado en 360, 768 y 1280 px, tema claro y oscuro.

## Tests requeridos

- Servicio con PGlite y migraciones reales: aportar y retirar desde la Alcancía, topes, lo libre y lo asignado, editar y eliminar un aporte asignado, archivar una meta, bloqueos al apagar o cambiar de modo, aislamiento entre personas, y que un aporte normal no cambie nada.
- Componentes: el diálogo de aportes con y sin Alcancía, la tarjeta y el detalle de la meta, la tarjeta de la Alcancía con "En metas" y "Libre".
- Test de protección de acciones.

## Orden de implementación

1. Migración, esquema y servicio (con `free` en el servicio de la Alcancía) con sus tests.
2. Topes y bloqueos en `release`, `save`, archivar y reactivar.
3. Diálogo de aportes, tarjeta y detalle de la meta.
4. Tarjeta de la Alcancía y movimientos.
5. Preguntas frecuentes, glosario, documentación y revisión en navegador.

## Decisiones aprobadas

- Aprobada por el usuario **con todas las recomendaciones**: marca `from_piggy` en cada aporte (sin movimientos nuevos ni cambios en el dinero disponible); "Desde la Alcancía" como opción por defecto cuando hay algo libre; archivar una meta devuelve su parte a lo libre; apagar la Alcancía o cambiar de modo con dinero en metas se bloquea; los aportes sin la Alcancía siguen sin tope; el diálogo de aportes se extiende con la opción y no se reescribe el servicio de metas.

## Notas de la implementación

- Migración `0018`: `from_piggy` en `goal_contributions`. Migración `0019`: pregunta frecuente nueva ("¿Puedo aportar a mis metas con el dinero de mi Alcancía?"), término "Libre en la Alcancía" y una frase más en la pregunta y el término de las metas.
- Lo asignado y lo libre se calculan (`piggyService.assignedToGoals`, `totalOf`, `free`, `overview`) y se leen en la tarjeta con `usePiggyOverview`.
- **Archivar** una meta pone `from_piggy` en falso en sus aportes (devuelve lo asignado a lo libre y desarchivar no lo vuelve a asignar). Por eso el detalle de esos aportes pierde la marca "De la Alcancía".
- El bloqueo al apagar o cambiar de modo se revisa **antes** que el de "libera primero", para que el mensaje sea el de las metas.
- El diálogo de aportes guarda la elección de origen en el hook (no en el formulario) para poder poner por defecto "Desde la Alcancía" cuando ya se sabe cuánto hay libre.
