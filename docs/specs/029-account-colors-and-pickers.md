# Color de las cuentas, selector de cuenta con botones y categorías al editar

Estado: hecha (migración 0012 sin aplicar a Neon; falta tu revisión con sesión)

Referencias: specs 005 (cuentas), 006 (transacciones), 018b (resumen del día), 027 (formularios), `docs/design/yupi-brand.md`, `docs/refactor-nextjs-neon.md`.

## Objetivo

Cuatro ajustes de uso diario:

1. **Editar transacción** muestra las categorías con los mismos botones que **Nueva transacción**, no con una lista desplegable.
2. Cada **cuenta tiene un color de referencia** (obligatorio, violeta por defecto) para reconocerla de un vistazo.
3. **Todos los formularios que piden elegir una cuenta** la muestran como botones, igual que el Resumen del día, con **las cuentas más usadas primero** (como las categorías), y el botón seleccionado se pinta con **el color de esa cuenta**, también en el Resumen del día (hoy siempre es violeta).
4. **Nueva cuenta:** el campo Nombre lleva un texto de ayuda.

## Decisiones (con mi recomendación)

1. **Editar transacción con botones:** se usa el mismo componente de botones de categorías que Nueva transacción. La categoría que se está editando aparece **seleccionada**; si no está entre las más usadas, se **añade a los botones** para que se vea, y "Más" abre la lista completa como en Nueva. Se quita la lógica que hoy decide "botones solo al crear".
2. **Color de la cuenta:** una columna `color` en `accounts`, obligatoria, con **8 colores fijos** (clave de paleta, no un código hex, para respetar los temas claro y oscuro): `violet` (por defecto), `blue`, `teal`, `green`, `amber`, `orange`, `red` y `pink`. Cada uno es un **token semántico** nuevo en `globals.css` (fondo y texto, con valores para claro y oscuro y contraste mínimo de 4.5:1 en el texto). El violeta es el de hoy (el fondo del botón de cuenta del Resumen del día).
3. **Dónde se elige el color:** en Nueva y Editar cuenta, una fila de **muestras de color** debajo de Tipo (grupo de opciones, objetivo táctil de 44 px, la elegida con una marca y texto accesible). Por defecto violeta.
4. **Selector de cuenta con botones:** un componente compartido **`AccountPicker`** (grupo de opciones con rol `radiogroup`) reemplaza a la lista desplegable de cuentas en:
   - Nueva y Editar transacción (Cuenta).
   - Transferencia y Pagar tarjeta (Cuenta de origen y de destino; el destino excluye al origen, como hoy).
   - Calibrar saldo (Cuenta, cuando no viene fijada).
   - Resumen del día (hoy son pestañas): pasa a usar el mismo componente.
5. **Las cuentas más usadas van primero, como las categorías.** Se ordenan por uso en los últimos 90 días (movimientos y transferencias, en cualquiera de los dos lados), de más a menos; las que no se usan siguen por nombre. Como hay como máximo 8 cuentas se muestran **todas** como botones, sin "Más". Un nuevo servicio `frequentAccounts(userId)` (igual que `frequentCategories`, con `now` inyectable y una sola consulta) y un hook `useFrequentAccounts` alimentan el `AccountPicker`. La lista de Cuentas sigue ordenada por nombre. En el Resumen del día, la cuenta activa de partida pasa a ser la más usada.
6. **Cómo se ve:** cada botón muestra el nombre de la cuenta (`min-w-0` y `truncate`) y un punto con su color; **seleccionado**, el fondo es **el color de la cuenta** con texto contrastado. En pantallas estrechas va en dos columnas y se ajusta con el máximo de 8 cuentas.
7. **Color en la lista de Cuentas:** el icono de cada cuenta toma su color, para identificarla rápido. Mostrar el color en otras listas (filas de movimientos, gráficos) **no entra** en esta spec.
8. **Texto de ayuda de Nombre (Nueva cuenta):** "Nombre de tu banco o billetera: ejemplo BCP" (en una constante, texto de ayuda dentro del campo).
9. **Migración aditiva** (la siguiente en orden, sin dependencia con la 028a): `accounts.color text not null default 'violet'` con `CHECK` de las 8 claves. Todas las cuentas existentes quedan en violeta. **Se aplica a Neon solo con OK explícito.**
10. **Logos de bancos** (opcional): **no se incluyen en esta spec** (ver la pregunta 1). El color es lo obligatorio y alcanza para identificar las cuentas.

## Alcance

- Incluye: columna y `CHECK`, orden por uso de las cuentas (servicio y hook), esquema y servicio de cuentas con `color`, tokens de color, selector de muestras en el formulario de cuenta, componente `AccountPicker`, su uso en los cuatro formularios, color en la lista de Cuentas, botones de categorías al editar, texto de ayuda, tests y docs (`BRIEF`, `yupi-brand`).
- No incluye: logos de bancos, color en filas de movimientos o gráficos, colores personalizados fuera de las 8 muestras ni cambios en cómo se calculan saldos.

## Reglas

- Solo tokens semánticos (F1); objetivos de 44 px, foco visible y estado también en texto (F4); `min-w-0` con `truncate` (F7). Textos en constantes (E6, F5); lógica en hooks, componentes que solo dibujan (D1).
- El componente compartido se extiende con props, sin duplicarse (D9, D10). `EntitySelect` sigue existiendo para categorías y otras listas que no son cuentas.
- La acción de cuentas sigue fina con `requireUserId()` primero; el color se valida con Zod y con el `CHECK` de la base (B2).

## Pantallas y diseño

**No hay rutas ni modales nuevos.** Se mejoran las pantallas que ya existen: el formulario de cuenta (muestras de color y texto de ayuda), Nueva y Editar transacción, Transferencia y Pagar tarjeta, Calibrar saldo, Resumen del día y la lista de Cuentas. La pieza nueva es el componente compartido `AccountPicker`.

**Diseño:** el mismo de la app: botones `rounded-2xl` con borde `border-input`, 44 px de alto mínimo, foco visible, solo tokens de color (los 8 colores de cuenta son tokens nuevos con valores para claro y oscuro) y textos en constantes. El cerdito de los títulos de modal sigue como hoy.

## Preguntas antes de aprobar

1. **Logos de los bancos más usados del Perú (opcional).** Recomiendo **no incluirlos**: son marcas registradas, hay que tener los archivos con permiso de uso y no puedo descargarlos de forma fiable. Opciones: (a) sin logos, solo color (recomendado); (b) más adelante, si tú aportas los archivos con permiso, una spec aparte que los añada como insignia opcional de la cuenta. ¿Cuál eliges?
2. **Color en otras pantallas.** Esta spec lo usa en los selectores y en la lista de Cuentas. ¿Se deja así, o también en las filas de movimientos y el detalle? Recomiendo dejarlo así y valorarlo después.
3. **Refactor de código existente** (regla del proyecto). Al tocar el formulario de transacción se simplifica la lógica de "botones solo al crear", y se cambian cuatro formularios para usar `AccountPicker`. Recomiendo **hacerlo ahora**: ya se modifican esos archivos. ¿Confirmas?

## Criterios de aceptación

- AC1: Editar transacción muestra los botones de categorías, con la categoría actual seleccionada aunque no sea de las más usadas, y "Más" abre la lista completa.
- AC2: cada cuenta tiene un color; las existentes quedan en violeta y las nuevas parten de violeta; solo se aceptan las 8 claves.
- AC3: Nueva y Editar cuenta permiten elegir el color con muestras accesibles, y el color se guarda y se vuelve a mostrar al editar.
- AC4: Nueva y Editar transacción, Transferencia, Pagar tarjeta, Calibrar saldo y Resumen del día muestran las cuentas como botones, con el seleccionado en el color de la cuenta (también en el Resumen del día).
- AC4b: las cuentas aparecen ordenadas por uso en los últimos 90 días (las más usadas primero) y las sin uso por nombre; se ven todas, sin "Más".
- AC5: en Transferencia el destino no ofrece la cuenta de origen, como antes.
- AC6: la lista de Cuentas muestra el color de cada cuenta en su icono.
- AC7: Nueva cuenta muestra "Nombre de tu banco o billetera: ejemplo BCP" en el campo Nombre.
- AC8: los colores se leen bien en tema claro y oscuro, y todo cabe en móvil con 8 cuentas.
- AC9: `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- Servicio de cuentas con PGlite y migraciones reales: color por defecto, guardar y editar, rechazo de una clave inválida (esquema y `CHECK`), aislamiento por usuario, y `frequentAccounts` (orden por uso en 90 días contando movimientos y transferencias de ambos lados, desempate por nombre, archivadas fuera, aislamiento por usuario).
- `AccountPicker`: orden por uso, botones por cuenta, selección, color del seleccionado, nombres largos, accesibilidad (`radiogroup`, teclado).
- Formularios: Editar transacción con categoría actual fuera de las más usadas; Transferencia excluye el origen; Calibrar con cuenta fijada no muestra el selector; Resumen del día pinta el color de la cuenta.
- Formulario de cuenta: muestras de color, valor por defecto y edición; texto de ayuda del nombre.
- Lista de Cuentas: icono con el color.

## Orden de implementación

1. Migración, esquema y servicio de cuentas, tokens de color.
2. Muestras de color en el formulario de cuenta y color en la lista.
3. `AccountPicker` y su uso en los cuatro formularios.
4. Botones de categorías al editar y simplificación del hook.
5. Texto de ayuda, tests, lint, build y revisión en móvil y escritorio.

## Decisiones aprobadas

- Aprobada por el usuario **con todas las recomendaciones**: sin logos de bancos (solo color; los logos quedan para una spec aparte si el usuario aporta los archivos con permiso), el color solo en los selectores y en la lista de Cuentas, y el refactor del formulario de transacción y de los cuatro formularios de cuenta se hace ahora.
