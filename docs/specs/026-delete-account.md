# Eliminar mi cuenta

Estado: hecha (falta tu revisión con sesión; prueba con una cuenta de prueba, no con la tuya)

## Objetivo

Que cada persona pueda **borrar su cuenta y todos sus datos** desde Ajustes, y que después pueda **crear una cuenta nueva con el mismo correo o la misma cuenta de Google**. Es lo que promete la política de privacidad ("puedes pedir borrar tus datos") y hoy solo se podría hacer escribiendo al contacto.

Referencias: spec 025 (privacidad), `docs/architecture/system-design.md` (qué guarda cada sistema), `docs/DEPLOY.md` §6 (Clerk), `docs/refactor-nextjs-neon.md`.

## Decisiones (con mi recomendación)

1. **Dónde:** en Ajustes, al final, una zona aparte "Zona de peligro" con el botón **Eliminar mi cuenta** (color de peligro, no dentro de la lista de opciones normales).
2. **Confirmación fuerte, en un diálogo:** explica qué se borra ("tus cuentas, categorías, movimientos, presupuestos, metas y compras evitadas; no se puede deshacer") y pide **escribir `ELIMINAR`** para habilitar el botón final. Sin esa palabra el botón queda deshabilitado.
3. **Qué se borra, en este orden:**
   1. **Todos los datos de Neon** de esa persona, en **una sola transacción** (si algo falla no se borra nada): movimientos, transferencias, presupuestos, compras evitadas, aportes, metas, tandas de registro, cuentas, categorías y ajustes. Se respeta el orden por las claves foráneas (`restrict`).
   2. **La persona en Clerk**, con la API de servidor (`users.deleteUser`). Así su correo o su cuenta de Google quedan libres.
   3. Cerrar la sesión y llevarla a la página de bienvenida con un aviso "Tu cuenta fue eliminada".
4. **Por qué ese orden:** si el paso 2 falla, los datos ya no existen y la persona puede **reintentar** el borrado sin perder nada más (es idempotente). Al revés, quedarían datos huérfanos a los que nadie podría volver a entrar.
5. **Volver a registrarse:** al borrar la persona en Clerk, una cuenta nueva con el mismo correo o con la misma cuenta de Google recibe **otro identificador**, así que empieza **vacía**, con las categorías por defecto, como una persona nueva. Nada de lo anterior reaparece.
6. **Preferencias del dispositivo** (tema, ocultar saldo, guía): se limpian del navegador al terminar; no son datos de la cuenta.
7. **Protección contra olvidos futuros:** un test recorre todas las tablas de la base que tengan columna `user_id` y comprueba que el borrado las vacía. Si alguien añade una tabla nueva y no la incluye, el test falla.
8. **Sin copia de seguridad ni "papelera":** el borrado es definitivo; el diálogo lo dice claro. (Las copias internas de Neon pueden conservar datos un tiempo según su política; se anota en la política de privacidad.)

## Alcance

- Incluye: acción fina con `requireUserId()` primero (entra en el test de protección de acciones); servicio `createAccountDeletionService(db)` con `db.transaction`; llamada a Clerk detrás de una función que se puede reemplazar en los tests; hook; diálogo de confirmación con la palabra `ELIMINAR`; zona de peligro en Ajustes; mensaje en la bienvenida; línea nueva en la política de privacidad; tests; docs.
- No incluye: exportar los datos antes de borrar, "desactivar temporalmente", recuperar una cuenta borrada ni cambios en la base (sin migración).

## Reglas

- `userId` solo de Clerk en el servidor; el servicio filtra siempre por `userId` (A3). Escritura de varios pasos en `db.transaction` (A4).
- Errores con mensaje seguro en español; si Clerk falla se dice "Borramos tus datos pero no pudimos cerrar tu cuenta; inténtalo de nuevo" y el botón permite reintentar. Nada de SQL ni ids en mensajes ni registros.
- Textos en constantes, lógica en un hook, el componente solo dibuja (D1). Solo tokens de color (F1), objetivos de 44 px y foco visible (F4).
- La palabra de confirmación y los textos van en `constants/`.

## Archivos (previstos)

- `src/modules/account-deletion/` (`constants`, `services/account-deletion.service.ts` y su test, `actions`, `hooks`, `components/delete-account-dialog.tsx`), `src/modules/settings/components/settings-page.tsx`, `src/modules/legal/constants/legal.ts`, `src/modules/landing/` (aviso), `docs/DEPLOY.md`, `docs/BRIEF.md`.

## Criterios de aceptación

- En Ajustes hay una zona de peligro con "Eliminar mi cuenta"; el diálogo no permite confirmar hasta escribir `ELIMINAR`.
- Al confirmar se borran todos los datos de esa persona y su usuario en Clerk, y termina en la bienvenida con el aviso.
- Los datos de otras personas no se tocan.
- Tras borrar, registrarse otra vez con el mismo correo o con Google funciona y la cuenta empieza vacía.
- Si Clerk falla, se puede reintentar sin errores y sin datos duplicados.
- `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- Servicio con PGlite y migraciones reales: borra todo lo de la persona (datos de todas las tablas con varios movimientos y dependencias) y deja intacto lo de otra; es idempotente; deja la base vacía de esa persona en **todas** las tablas con `user_id`.
- Acción: exige sesión; si Clerk falla devuelve el mensaje de reintento y los datos ya borrados siguen borrados.
- Diálogo: el botón final está deshabilitado hasta escribir `ELIMINAR` (con mayúsculas exactas), muestra el error y permite reintentar.
- Ajustes: la zona de peligro aparece al final.
