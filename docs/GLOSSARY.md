# Glosario financiero de Yupi!

**Estado:** referencia conceptual del producto  
**Fecha:** 21 de diciembre de 2026

Este documento fija el significado de los conceptos financieros usados en Yupi! para evitar que una misma palabra represente saldos distintos. Las definiciones deben respetarse en la interfaz, los cálculos, los servicios y futuras especificaciones.

## 1. Conceptos principales

### Saldo de cuentas
Dinero que actualmente refleja cada cuenta registrada en Yupi!, calculado a partir de su saldo inicial y de los movimientos asociados: ingresos, gastos, transferencias y ajustes de saldo. Una tarjeta de crédito representa deuda, no dinero líquido.

Responde: **«¿Cuánto tiene o debe esta cuenta?»** No significa que todo ese importe esté libre para gastar.

### Presupuestos
Límites de gasto que el usuario define para categorías durante un mes calendario. Sirven para planificar y controlar cuánto se desea gastar en cada categoría.

El presupuesto restante es la diferencia entre el límite de una categoría y el gasto que se le ha imputado. No representa dinero físico ni garantiza que exista ese importe en una cuenta.

**Importante:** el día de inicio configurado para el balance del período no modifica los rangos mensuales de los presupuestos ni el acumulado mensual de gastos.

### Balance del período
Resultado neto de los movimientos ordinarios de ingreso y gasto dentro del período configurado por el usuario.

**Fórmula:** Ingresos del período − Gastos del período.

Un balance positivo indica que los ingresos registrados superaron los gastos registrados durante ese período. Un balance negativo indica lo contrario.

El balance del período es un resultado analítico: por sí solo no demuestra que exista esa misma cantidad de efectivo disponible. La liquidez real de las cuentas y las obligaciones pendientes deben considerarse antes de transferir dinero a la Alcancía.

Cambiar el día de inicio del período modifica este cálculo, pero no cambia los presupuestos mensuales ni sus rangos.

### Ingresos acumulados
Suma de los ingresos ordinarios registrados dentro del rango consultado. No debe confundirse con el saldo actual de las cuentas ni con el balance del período.

### Gastos acumulados
Suma de los gastos ordinarios registrados dentro del rango consultado. Los ajustes de saldo y las transferencias no se consideran gastos ordinarios.

### Ahorro acumulado
Dinero que efectivamente se ha apartado y conserva su respaldo en una cuenta real designada como Alcancía. No se calcula sumando presupuestos no utilizados ni compras evitadas.

### Dinero disponible
Estimación del dinero que puede utilizarse después de considerar la liquidez, la deuda de tarjetas y las reservas aplicables, según la fórmula vigente de Yupi!. No equivale al saldo total de las cuentas ni al presupuesto restante.

### Reserva
Importe que el usuario decide separar para no tratarlo como dinero de libre uso. En el modelo principal de Alcancía, el dinero reservado debe estar respaldado por el saldo de la cuenta real asignada como Alcancía.

### Disponible sin reservar
Parte del balance positivo del período que el usuario decide no transferir a la Alcancía. Se conserva como dato histórico de la decisión de cierre, pero **no crea dinero, no aumenta saldos y no es una cuenta adicional**.

### Alcancía
Función opcional de ahorro respaldada por una cuenta real existente en Yupi!. Cuando el usuario activa esta función, debe seleccionar una cuenta para utilizarla como Alcancía. Las transferencias hacia o desde esa cuenta mueven dinero real entre cuentas y quedan registradas como transferencias.

La cuenta seleccionada no puede ser una cuenta de tarjeta de crédito. La activación de la función es opcional; la asignación de una cuenta es obligatoria mientras esté activada.

### Asignación a una meta
Registro interno que indica qué parte del dinero de la Alcancía está destinada a una meta concreta. Es una distribución del ahorro ya existente, no un ingreso, gasto ni transferencia adicional. La suma asignada a metas no puede superar el saldo disponible de la Alcancía.

### Calibración o ajuste de saldo
Operación para corregir el saldo registrado de una cuenta y hacerlo coincidir con el saldo real conocido. Es una excepción de conciliación: no debe inventar ingresos ni gastos ordinarios y no debe alterar presupuestos ni el balance del período.

### Saldo inicial
Importe con el que una cuenta comienza su historial dentro de Yupi!. Es el punto de partida para calcular el saldo de la cuenta; no es un ingreso del período.

## Modos de la Alcancía (spec 028a)

Dos interruptores independientes en Ajustes → Alcancía:

- **Usar Alcancía** (modo A): una cuenta real hace de Alcancía y el botón **Reservar** mueve dinero real a ella con una transferencia.
- **Guardar el historial de cierres** (modo B, junto con el anterior): al terminar cada período se cierra con confirmación, se guarda su resultado y se avisa en la campana.
- Solo el historial, sin Alcancía: el cierre muestra el resumen sin ofrecer transferir.

La cuenta Alcancía queda fuera del dinero disponible. **Disponible sin reservar** no se guarda: es el balance positivo menos lo reservado.

## Alcancía virtual (spec 031)

La Alcancía puede ser una **cuenta aparte** o una **reserva virtual**. En la virtual, **Reservar** y **Liberar** no mueven dinero entre cuentas: anotan un importe apartado, que se calcula sumando sus movimientos (reservado − liberado) y se descuenta del dinero disponible. El cierre del período puede reservar en cualquiera de los dos modos. Para cambiar de modo o apagar la Alcancía hay que liberar antes lo apartado.

## Metas respaldadas por la Alcancía (spec 028b)

Un aporte a una meta puede salir de la Alcancía: el dinero sigue apartado y solo se **asigna** a la meta, así que no cambia el total de la Alcancía ni el dinero disponible. Lo **libre** es el total de la Alcancía menos lo asignado a metas; solo eso se puede aportar a una meta desde la Alcancía o liberar. Los aportes normales siguen sin límite.

## 2. Cómo se relacionan los conceptos

- **Saldo de cuentas** describe dónde está el dinero (o la deuda).
- **Presupuestos** describen cuánto se planea gastar por categoría en un mes.
- **Balance del período** describe el resultado de ingresos menos gastos en el período configurado.
- **Alcancía / ahorro acumulado** describe dinero real apartado en una cuenta.
- **Disponible sin reservar** describe una decisión histórica de no apartar una parte del balance; no es otro saldo.
- **Asignaciones a metas** distribuyen conceptualmente el saldo de la Alcancía, sin duplicar el dinero.

Estos valores no deben sumarse entre sí como si fueran bolsas de dinero independientes.

## 3. Ejemplo

Durante un período se registran S/ 2,500 de ingresos y S/ 1,900 de gastos:

- Balance del período: **S/ 600**.
- El usuario decide transferir S/ 400 desde una cuenta de origen hacia su cuenta Alcancía.
- Disponible sin reservar registrado en el cierre: **S/ 200**.
- El saldo real de la cuenta Alcancía aumenta en S/ 400.
- El registro de S/ 200 solo explica la decisión; no modifica el saldo de ninguna cuenta.

Si luego se asignan S/ 150 de la Alcancía a una meta, el ahorro total sigue siendo S/ 400. Quedan S/ 250 sin asignar a metas dentro de la Alcancía.

## 4. Movimientos que explican cambios de saldo

Todo cambio de saldo debe poder explicarse mediante una de estas operaciones:

- **Ingreso:** entrada ordinaria de dinero a una cuenta.
- **Gasto:** salida ordinaria de dinero de una cuenta.
- **Transferencia:** movimiento de dinero entre dos cuentas propias; no es ingreso ni gasto consolidado.
- **Asignación interna:** distribución de una parte del ahorro de la Alcancía hacia una meta; no mueve dinero entre cuentas.
- **Gasto real con dinero de una meta:** gasto ordinario registrado en la cuenta desde la que se paga; debe reflejarse también en la reducción de la asignación correspondiente.
- **Calibración:** corrección excepcional del saldo de una cuenta, excluida de ingresos, gastos y presupuestos.
- **Saldo inicial:** punto de partida de una cuenta, separado de los ingresos del período.

No se debe usar una asignación interna o un aporte a una meta para simular una transferencia real. Tampoco se debe registrar una transferencia como ingreso o gasto.

## 5. Reglas de interpretación

1. El balance del período no es lo mismo que el saldo de una cuenta.
2. Un presupuesto no es una cuenta ni dinero reservado físicamente.
3. Un presupuesto no utilizado no se convierte automáticamente en ahorro.
4. Un balance positivo no garantiza liquidez suficiente para transferirlo íntegramente.
5. El ahorro real de la Alcancía debe estar respaldado por el saldo de su cuenta.
6. Las transferencias no modifican los ingresos ni los gastos consolidados.
7. Las calibraciones no se presentan como ingresos o gastos ordinarios.
8. El día de inicio del período solo afecta al balance del período, no a los presupuestos mensuales.
