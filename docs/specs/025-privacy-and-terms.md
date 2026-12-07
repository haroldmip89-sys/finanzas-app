# Política de privacidad y condiciones del servicio

Estado: aprobada

## Objetivo

Google exige una **página principal** y una **política de privacidad** públicas para pasar la pantalla de consentimiento del inicio de sesión con Google a producción (hoy el botón "Publicar aplicación" está deshabilitado por eso). Esta spec añade dos páginas públicas en español, `/privacy` y `/terms`, con texto breve y claro, y las enlaza desde la página de bienvenida.

Referencias: `docs/DEPLOY.md` §10 (pendiente "Páginas de privacidad y términos"), `docs/architecture/system-design.md` (qué guarda cada sistema), `docs/refactor-nextjs-neon.md`.

## Decisiones (con mi recomendación)

1. **Rutas públicas** `/privacy` ("Política de privacidad") y `/terms` ("Condiciones del servicio"), sin sesión. Las URL para Google serán `https://yupi-app-eight.vercel.app/privacy` y `/terms`.
2. **Contenido de la política** (frases cortas, sin jerga), a partir de lo que la app realmente hace:
   - **Qué datos hay:** tu nombre y correo (los guarda Clerk al iniciar sesión, con correo o con Google); lo que registras en Yupi! (cuentas, categorías, movimientos, presupuestos, metas, compras evitadas), guardado en una base de datos Neon ligada a tu identificador, sin tu correo.
   - **Para qué se usan:** solo para mostrarte tus cifras. No se venden, no se comparten con terceros para publicidad y la app no usa anuncios.
   - **Con quién se procesan:** Clerk (identidad), Neon (base de datos) y Vercel (alojamiento), solo para que la app funcione.
   - **Inicio de sesión con Google:** Yupi! solo recibe tu nombre, correo y foto de perfil básicos; no accede a tu Gmail, contactos ni ningún otro dato de tu cuenta de Google.
   - **Qué se guarda en tu dispositivo:** una cookie de sesión (Clerk) y tus preferencias (tema, ocultar saldo, guía) en el almacenamiento del navegador.
   - **Tus derechos:** puedes pedir ver, corregir o borrar tus datos escribiendo al correo de contacto.
   - **Seguridad y cambios:** cada dato es solo tuyo; la fecha de "última actualización" va arriba.
3. **Contenido de las condiciones:** Yupi! es una herramienta personal para llevar tus cuentas, no da asesoría financiera, legal ni de inversión; los importes y cálculos son orientativos (el dinero disponible es una estimación); eres responsable de lo que registras y de tu cuenta; el servicio puede cambiar o interrumpirse; el uso indebido puede llevar a cerrar la cuenta; ley aplicable: Perú.
4. **Correo de contacto:** va en una variable de entorno pública `NEXT_PUBLIC_CONTACT_EMAIL` (no en el código ni en el repositorio). Si no está definida, las páginas dicen "el contacto del sitio" sin mostrar correo. **Necesito que me digas qué correo quieres mostrar** (o prefieres que la política no muestre ninguno por ahora).
5. **Enlaces:** pie de la página de bienvenida ("Privacidad · Condiciones"), enlace cruzado entre las dos páginas, y ambas en el `sitemap`. No entran en `robots` como privadas.
6. **No es asesoría legal:** el texto es una base clara y honesta de lo que hace la app; si vas a abrir la app al público general, conviene que lo revise alguien con conocimientos legales.

## Alcance

- Incluye: dos rutas públicas con `metadata`, `loading.tsx` y `error.tsx` (F6); componente de página legal que solo dibuja, con el texto en `constants/` del módulo `legal`; fecha de última actualización como constante; enlaces en la bienvenida y en el sitemap; `docs/DEPLOY.md` §10 con los pasos para pegar las URL en Google; tests.
- No incluye: aceptación de términos al registrarse, banner de cookies (solo se usan cookies necesarias), exportar o borrar datos desde la app, ni traducciones.

## Reglas

- Textos en constantes (E6, F5), solo tokens (F1), mobile-first con `min-w-0` (F7), encabezados en orden, vínculos con foco visible (F4).
- La página solo lee la variable pública del correo; ningún secreto.

## Archivos (previstos)

- `src/app/privacy/{page,loading,error}.tsx`, `src/app/terms/{page,loading,error}.tsx`, `src/app/sitemap.ts`.
- `src/modules/legal/{constants,components}` (texto, `LegalPage`), `src/modules/landing/components/landing-page.tsx` (pie con enlaces), `.env.example`, `docs/DEPLOY.md`.

## Criterios de aceptación

- `/privacy` y `/terms` abren sin iniciar sesión y muestran su texto, con la fecha de actualización y un enlace a la otra página.
- El pie de la bienvenida enlaza a las dos.
- Con `NEXT_PUBLIC_CONTACT_EMAIL` definida se muestra como enlace `mailto:`; sin ella no se muestra ningún correo.
- Ambas están en el sitemap y no están bloqueadas en `robots`.
- `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- `LegalPage`: título, secciones, fecha y enlace cruzado; correo con y sin variable.
- Bienvenida: enlaces a `/privacy` y `/terms` en el pie.
- Sitemap: incluye las dos rutas.
