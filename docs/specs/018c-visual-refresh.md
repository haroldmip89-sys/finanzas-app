# Renovación visual de Movimientos y formularios

Estado: borrador

## Objetivo

Aplicar **cambios visuales pequeños** a Movimientos y a los formularios de transacción tomando como referencia la captura de Zieflow Personal Finance UI App (Fauziah, Dribbble). Es solo una inspiración para composición, jerarquía y densidad: **no se copia**, y no cambia contenido, funciones ni lógica (parte de la spec 018, dividida en 018a, 018b y 018c).

Se hace **al final**, después de 018a y 018b.

## Referencia

La captura está en `docs/design/` y **no se sube al repositorio** (está ignorada en `.gitignore`). Antes de escribir los detalles de esta spec la reviso y la comparo con las pantallas reales.

## Principios (acordados)

1. Se conserva todo el contenido del producto, los **iconos actuales** y la lógica financiera.
2. Tema oscuro por defecto, con tema claro y selección de tema intactos.
3. Mobile-first, a 360, 768 y 1280 px, sin scroll horizontal.
4. Se parte de los tokens y componentes de la spec 012; no se crea un sistema de diseño nuevo.
5. Sin librerías nuevas.

## Alcance previsto

- Lista de Movimientos: más compacta y legible (jerarquía de descripción, categoría, cuenta, fecha e importe), importes con signo y distintos sin depender solo del color.
- Cabecera de Movimientos con el resumen del periodo más fácil de interpretar.
- Formularios de nueva transacción y transferencia: espaciado, jerarquía, foco y teclado numérico; mismos campos y flujo.
- Ajustes finos de tarjetas y estados vacíos donde ayude, sin cambiar el contenido.

## Pendiente de definir al empezar

Criterios de aceptación, archivos y tests se escriben cuando se revise la captura y se decida qué detalles concretos se toman de ella. Esta spec no se implementa hasta que se apruebe completa.
