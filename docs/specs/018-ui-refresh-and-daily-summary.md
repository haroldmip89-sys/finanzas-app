# Spec 018 — Renovación visual y registro resumido de movimientos

- **Fecha:** 6 de diciembre de 2026
- **Autor:** ChatGPT (OpenAI), agente de IA
- **Estado:** Propuesta pendiente de aprobación e implementación
- **Destino:** Claude Code (implementador)
- **Referencia visual:** captura compartida por el usuario de *Zieflow Personal Finance UI App* (Fauziah, Dribbble).

## Objetivo

Mejorar la presentación visual y reducir los pasos necesarios para registrar movimientos, sin cambiar innecesariamente la información, las opciones ni las reglas financieras que ya ofrece Yupi.

Esta spec reúne los acuerdos conversados el 6 de diciembre de 2026. Es una propuesta funcional y visual; **no se ha implementado ningún cambio de código**.

## Principios y límites

1. **Conservar el contenido del producto.** El rediseño no debe eliminar, renombrar ni reorganizar arbitrariamente datos, indicadores, gráficos, opciones o funcionalidades existentes.
2. **Conservar los iconos actuales.** Al usuario le agradan los iconos que ya tiene Yupi. No sustituir la biblioteca, el lenguaje visual ni los iconos actuales por otros. Se permite ajustar tamaño, alineación, contenedor y color de presentación, manteniendo su identidad y significado.
3. **Conservar la lógica financiera.** No cambiar fórmulas de saldo disponible, presupuestos, cuentas, transacciones, transferencias ni reportes existentes, salvo la nueva operación de registro resumido descrita aquí.
4. **Dark mode predeterminado.** Mantener el tema oscuro como predeterminado y conservar la alternancia de tema claro/oscuro/sistema ya disponible. No eliminar el tema claro.
5. **Mobile-first y responsive.** Verificar a 360, 768 y 1280 px, sin scroll horizontal.
6. **Simplicidad.** Los movimientos frecuentes deben registrarse con pocos clics y sin pasos innecesarios.
7. Inspeccionar el código y los componentes reales antes de implementar. Reutilizar componentes y patrones existentes; no añadir dependencias sin justificación.

## 1. Renovación visual general

Actualizar el lenguaje visual de Yupi tomando la captura de Zieflow como inspiración para composición, jerarquía, tarjetas y densidad visual. No copiarla literalmente.

### Dirección visual

- Tema oscuro predeterminado, con superficies carbón/grafito y contraste legible.
- Violeta como color principal de marca y para acciones/estados seleccionados.
- Mantener los colores semánticos actuales de ingresos, gastos, estados y categorías cuando ya estén definidos.
- Tarjetas con jerarquía, espaciado y profundidad sutiles; evitar exceso de bordes, sombras o gradientes.
- Mejorar consistencia de tipografía, tamaños, pesos, alineación y espaciado.
- Mantener los iconos actuales; no rediseñar la iconografía ni sustituirla.
- Mantener la mascota Yupi y su identidad existente; su presencia puede integrarse visualmente donde ya tenga sentido, sin introducirla en todas las pantallas.
- Conservar accesibilidad, foco visible, contraste, áreas táctiles y estados de carga/error/vacío.

### Alcance

Aplicar el sistema visual a las pantallas existentes de forma progresiva y consistente. No cambiar el contenido funcional ni el orden de información salvo los ajustes expresamente indicados en esta spec.

Antes de crear nuevos tokens o componentes, revisar los tokens y la base visual de la spec 012. Evitar duplicar sistemas de diseño.

## 2. Dashboard: conservar estructura e información

El dashboard debe conservar los datos, indicadores, opciones y secciones que muestra actualmente. El trabajo aquí es principalmente visual.

Mantener, como mínimo, la estructura funcional vigente:
- Tarjeta de dinero/saldo disponible.
- Presupuestos pendientes/restantes.
- Los cuatro botones grandes de acciones para agregar movimientos.
- Gráficos y evolución de gastos.
- Consumos y progreso de presupuestos.
- Las demás secciones e indicadores que ya existan.

No reemplazar estos elementos por una nueva composición de datos inspirada en Zieflow. La referencia visual de Zieflow se aplicará principalmente a Movimientos y a los formularios.

### 2.1. Ocultar/mostrar el saldo

Añadir un control con icono de ojo en la tarjeta del saldo disponible, siguiendo el patrón de privacidad de aplicaciones bancarias y billeteras.

- Estado visible: mostrar el importe normalmente.
- Estado oculto: sustituir los dígitos por una máscara (por ejemplo, `S/ ****.**`).
- Al pulsar el control, alternar entre mostrar y ocultar.
- El control debe tener nombre accesible y estado anunciado (mostrar/ocultar saldo).
- No alterar el valor real, cálculos, consultas ni datos persistidos.
- No cambiar ni ocultar por defecto los demás importes del dashboard: el acuerdo actual se limita al saldo disponible.
- Definir el alcance de persistencia del estado (sesión o preferencia local) de acuerdo con los patrones actuales; no almacenar información sensible adicional.

## 3. Pantalla Movimientos: actualización visual

La captura de Zieflow se considera una referencia especialmente para la pantalla de movimientos.

Mantener la información y funcionalidades actuales (transacciones, transferencias, filtros, paginación, periodos y resúmenes). Mejorar su presentación:

- Cabecera clara con título y contexto del periodo.
- Balance/resumen del periodo visible y fácil de interpretar, respetando los cálculos existentes.
- Selector de periodo y filtros existentes, conservando su comportamiento.
- Lista compacta y legible, con descripción, categoría, cuenta, fecha e importe según la información disponible.
- Diferenciación visual de ingresos y gastos sin depender únicamente del color.
- Mantener los iconos actuales y sus asociaciones con categorías.
- Estados vacíos, carga, error y paginación consistentes.
- No eliminar datos de la lista ni cambiar criterios de consulta.

No convertir la pantalla Movimientos en un clon de la pantalla móvil de Zieflow; adaptar la jerarquía al contenido real de Yupi.

## 4. Formularios de nueva transacción

Actualizar visualmente el formulario/modal actual de nueva transacción tomando como referencia la composición compacta de Zieflow.

- Conservar los campos, validaciones, opciones y reglas que ya existen.
- Conservar el flujo actual de registro individual y la acción «Guardar y agregar otro».
- En móvil, respetar el patrón bottom sheet/dialog que ya utilice el proyecto; en escritorio, mantener un diálogo o panel apropiado.
- Mejorar jerarquía, espaciado, legibilidad, teclado numérico, foco y áreas táctiles.
- No eliminar el campo opcional de comentario.
- Los cambios visuales no deben alterar la lógica de creación.

## 5. Detalles de transacción: consulta sin página dedicada

No crear una página completa de detalle para cada transacción en esta fase.

Añadir una vista de consulta contextual, preferentemente un modal o bottom sheet, al seleccionar un movimiento desde la lista.

### Información

Mostrar los datos que existan para el tipo de movimiento:
- Tipo (ingreso o gasto).
- Descripción.
- Importe.
- Categoría.
- Cuenta.
- Fecha.
- Comentario, **solo cuando exista**.
- Cualquier otro dato ya almacenado que sea relevante y actualmente no tenga una forma práctica de consultarse.

Para transferencias, adaptar los campos (cuenta de origen, cuenta de destino, importe, fecha y descripción/comentario si existen).

### Acciones y reglas

- Mostrar acciones de editar y eliminar solo cuando ya estén permitidas por las reglas actuales.
- Respetar restricciones existentes para ajustes de saldo y transferencias.
- No permitir editar un ajuste de saldo si la regla actual indica que debe eliminarse y volver a calibrarse.
- No duplicar lógica de negocio; reutilizar acciones y validaciones existentes.
- El comentario opcional debe poder consultarse después de guardar. No es necesario mostrarlo en cada fila de la lista.
- Cerrar y volver a la lista sin perder filtros, periodo ni posición de navegación.

## 6. Nueva funcionalidad: Registro resumido del día por cuenta

Añadir una modalidad de registro rápido para cuando el usuario tenga varios gastos y/o ingresos del mismo día y no quiera abrir/guardar un formulario por cada movimiento.

No reemplaza el registro individual. Se ofrece como una opción adicional, manteniendo el formulario actual y «Guardar y agregar otro».

### 6.1. Acceso y estructura

Incorporar una opción claramente identificable como «Resumen del día» o «Registro resumido» dentro del flujo de agregar movimientos.

La pantalla debe incluir pestañas horizontales por cuenta (por ejemplo, Efectivo, BCP, Yape, BBVA), usando las cuentas reales del usuario. Cada pestaña contiene dos secciones en este orden:

1. **Gastos**, primero.
2. **Ingresos**, debajo.

Cambiar de pestaña permite introducir movimientos para otra cuenta sin abandonar el resumen. Los importes de cada cuenta deben mantenerse al cambiar de pestaña.

### 6.2. Categorías como filas de captura directa

El objetivo es evitar abrir un selector de categoría para cada movimiento.

- Cada categoría se presenta como una fila con el icono actual, nombre y campo de importe editable directamente.
- Mostrar inicialmente las cuatro categorías más utilizadas por el usuario para cada tipo (gasto/ingreso), si hay suficientes datos.
- Añadir «Ver todas» para desplegar las demás categorías disponibles de ese tipo.
- Las categorías se obtienen de las categorías reales del usuario; no inventar categorías ni cambiar su configuración.
- Si todavía no existe historial de uso suficiente, aplicar un orden estable y razonable basado en las categorías existentes.
- Los campos vacíos o con cero no generan movimientos.
- La fila debe permitir introducir el importe sin abrir un segundo formulario.
- La fecha del resumen se selecciona una sola vez y se aplica a todos los movimientos; por defecto, hoy en la zona horaria del producto (America/Lima).
- La cuenta corresponde a la pestaña seleccionada. El usuario puede cambiar de pestaña para distribuir movimientos entre distintas cuentas.

No exigir una categoría genérica para agrupar todos los gastos. La finalidad es registrar los importes directamente en sus categorías y conservar su efecto presupuestario.

### 6.3. Resumen y guardado

Mostrar un resumen actualizado automáticamente:
- Total de gastos.
- Total de ingresos.
- Balance neto (ingresos menos gastos).

El resumen debe reflejar todas las pestañas/cuentas, no solo la seleccionada. Debe ser fácil revisar cuánto se va a registrar antes de guardar.

Incluir una acción principal única: **«Guardar resumen»**.

- Guardar todos los movimientos no vacíos de todas las cuentas en una única operación atómica de servidor/base de datos.
- Si falla la operación, no dejar un subconjunto de movimientos guardado.
- Evitar duplicados ante doble clic, reintentos o latencia; aplicar el patrón de idempotencia que encaje con la arquitectura actual.
- Tras guardar correctamente, mostrar confirmación y refrescar/invalidatear las consultas relevantes (saldos, movimientos, presupuestos, dashboard y reportes).
- Si no hay importes mayores que cero, deshabilitar el guardado o mostrar una validación clara.
- Si ocurre un error, conservar los importes introducidos para que el usuario pueda reintentar.
- No crear movimientos para filas vacías o con cero.

### 6.4. Reglas financieras

Cada fila con importe mayor que cero crea una transacción ordinaria independiente, con su tipo, categoría, cuenta, fecha e información de auditoría.

- Los gastos afectan a los presupuestos de su categoría exactamente igual que los gastos creados individualmente.
- Los ingresos se reflejan en los totales de ingresos y en el saldo de la cuenta; no aumentan automáticamente los límites de presupuesto.
- Transferencias no se generan desde este formulario.
- Los ajustes de saldo no se crean desde este formulario y continúan excluidos de ingresos, gastos y presupuestos.
- No crear un único movimiento neto: preservar cada categoría y cada tipo como transacción independiente.
- No cambiar la fórmula de saldo disponible ni las reglas existentes de presupuestos.
- Usar importes en céntimos/enteros según las convenciones del proyecto; nunca cálculos monetarios con float.
- Validar en servidor propiedad de cuenta/categoría, correspondencia entre tipo y categoría, importes positivos, fecha y límites actuales.
- El aislamiento por usuario debe provenir de la autenticación del servidor, nunca de un identificador confiado al cliente.

### 6.5. UX rápida y accesible

- Diseñar primero para móvil y uso con una mano.
- Mantener pestañas de cuenta visibles y fáciles de cambiar.
- Foco directo en el campo de importe cuando el usuario entra a una fila, sin pasos extra.
- Teclado numérico decimal en móviles.
- Controles táctiles de al menos 44 px.
- No exigir completar campos opcionales.
- Evitar scroll horizontal; si hay muchas cuentas, usar pestañas desplazables con indicación visual.
- Mostrar claramente qué cuenta está seleccionada.
- El botón Guardar resumen debe permanecer accesible sin tapar filas ni controles (por ejemplo, footer fijo que respete safe areas).

## 7. Consideraciones técnicas

- Inspeccionar primero los módulos, schemas, acciones, servicios, hooks y componentes existentes.
- Mantener lógica de dominio en servicios y validación de servidor; componentes de UI no deben duplicar reglas financieras.
- Para el guardado por lotes, implementar una operación de servicio transaccional que reutilice las validaciones y reglas existentes. No invocar repetidamente acciones independientes desde el cliente como sustituto de una transacción atómica.
- Revisar las claves de invalidación de TanStack Query para refrescar todas las vistas afectadas.
- Reutilizar la biblioteca de iconos y componentes ya instalada.
- No añadir una dependencia de UI, gráficos, formularios o iconos sin una justificación técnica concreta.
- Mantener compatibilidad con la arquitectura Next.js App Router, server actions, Drizzle, Neon y Zod existente.
- No cambiar el esquema de base de datos salvo que el análisis demuestre que es imprescindible. Si se propone una migración (por ejemplo, para idempotencia o agrupación/auditoría de lotes), documentar la necesidad y el impacto antes de ejecutarla.
- Los movimientos pueden conservar su independencia sin añadir un identificador de lote si no hay una necesidad real de dominio. No introducir complejidad solo para etiquetar que fueron registrados juntos.

## 8. Criterios de aceptación

### Visual y dashboard
1. El tema oscuro continúa siendo el predeterminado; el tema claro y la selección de tema existente siguen funcionando.
2. Se actualiza la presentación visual sin eliminar ni alterar información, opciones o comportamiento existente.
3. Los iconos actuales se conservan; no se sustituyen por otra biblioteca o estilo.
4. El dashboard conserva sus tarjetas, los cuatro accesos grandes, gráficos, consumos y secciones actuales.
5. El saldo disponible se puede ocultar y mostrar mediante el control de ojo; la acción no altera los datos financieros.
6. La interfaz funciona a 360, 768 y 1280 px, sin scroll horizontal y con contraste/teclado/lector de pantalla adecuados.

### Movimientos y detalles
7. La pantalla Movimientos se moderniza visualmente conservando transacciones, transferencias, filtros, paginación, resúmenes y sus comportamientos.
8. El formulario individual conserva campos, validaciones, comentarios y «Guardar y agregar otro».
9. Al seleccionar un movimiento se puede consultar su información completa en modal/bottom sheet, incluido el comentario cuando exista.
10. No se crea una página completa de detalle por transacción en esta fase.
11. Editar/eliminar y las restricciones para ajustes/transferencias mantienen las reglas existentes.

### Registro resumido
12. Existe un acceso adicional al registro resumido sin quitar el flujo individual.
13. Se muestran pestañas para las cuentas existentes y los importes permanecen al cambiar entre pestañas.
14. Cada cuenta presenta primero Gastos y luego Ingresos.
15. Se muestran inicialmente las cuatro categorías más utilizadas de cada tipo, con opción de desplegar todas las categorías disponibles.
16. Los importes se introducen directamente en las filas, sin selector de categoría por movimiento.
17. El resumen de ingresos, gastos y balance neto se actualiza en tiempo real y considera todas las cuentas.
18. Un solo botón guarda todos los movimientos válidos de forma atómica; un fallo no deja guardado parcial y permite reintentar sin perder datos.
19. Cada importe crea una transacción ordinaria categorizada; los gastos afectan presupuestos y los ingresos no aumentan automáticamente sus límites.
20. Ajustes y transferencias no se generan ni se reclasifican desde el resumen.
21. Las consultas de saldos, movimientos, presupuestos y dashboard se actualizan tras guardar correctamente.

## 9. Tests requeridos

- Pruebas de componentes para el control mostrar/ocultar saldo y su accesibilidad.
- Pruebas de regresión para asegurar que el dashboard conserva las secciones y acciones actuales.
- Pruebas visuales/responsive de las pantallas modificadas en 360, 768 y 1280 px, en dark y light.
- Pruebas para que el formulario individual conserve comentarios y «Guardar y agregar otro».
- Pruebas de consulta de detalles: gasto, ingreso, transferencia, comentario presente/ausente, ajustes y restricciones de acciones.
- Pruebas del resumen: una cuenta, varias cuentas, solo gastos, solo ingresos, combinación de ambos, cambio de pestañas sin perder importes, cuatro categorías y «Ver todas», filas vacías/cero y fecha.
- Pruebas de reglas financieras: gastos actualizan presupuesto; ingresos no incrementan límites; ajustes y transferencias excluidos.
- Pruebas de atomicidad: error en una fila revierte todo el lote.
- Pruebas de autorización: no se puede usar una cuenta/categoría de otro usuario.
- Pruebas de importes en céntimos, límites, validaciones y prevención de duplicados/reintentos.
- Ejecutar `npm run lint`, `npm run test` y `npm run build` según scripts reales del proyecto; informar cualquier limitación del entorno.

## 10. Orden recomendado de implementación

1. Inspeccionar el sistema visual de la spec 012 y los componentes actuales; documentar qué se conserva.
2. Definir/refinar tokens y componentes sin cambiar iconos ni comportamiento.
3. Aplicar la renovación visual a Movimientos y al formulario individual.
4. Implementar el modal/bottom sheet de detalles y exponer los comentarios guardados.
5. Implementar la captura visual del resumen por cuenta y validar UX antes de conectar el guardado.
6. Implementar validación, servicio transaccional y acción de servidor para guardado atómico.
7. Conectar hooks, invalidación de consultas y estados de éxito/error.
8. Aplicar la renovación visual al resto de pantallas, conservando los datos y opciones actuales.
9. Añadir control de ocultar/mostrar saldo en el dashboard.
10. Ejecutar pruebas, lint, build y revisión visual en móvil/escritorio y ambos temas.

## Nota para Claude Code

Esta propuesta fue redactada por otro agente de IA (ChatGPT/OpenAI) el 6 de diciembre de 2026 a partir de acuerdos expresos del usuario. Antes de implementar, inspeccionar el estado real del repositorio y contrastar los componentes, las categorías más usadas, la paginación, el manejo de comentarios y las reglas de presupuestos. Si alguna decisión requiere modificar datos o lógica existente, explicar el motivo y pedir aprobación antes de ampliar el alcance.

**No cambiar el contenido funcional del dashboard ni sustituir los iconos actuales.** La prioridad es mejorar la presentación y reducir clics, no rediseñar el producto desde cero.
