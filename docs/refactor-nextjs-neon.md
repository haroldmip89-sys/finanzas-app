# Reglas de código de Yupi (Next.js · TypeScript · Neon/Drizzle · Clerk)

Reglas que se aplican **siempre** al escribir código en este proyecto. Salen de los checklists de ServiciosBack y ServiciosFront, adaptadas a este stack, y fueron elegidas una por una. Complementan a `docs/SETUP.md` (estructura y metodología) y a `CLAUDE.md`.

## Alcance

- Rigen para **todo el código nuevo o modificado de ahora en adelante**.
- Si al trabajar una spec se detecta **código ya existente que conviene refactorizar** (porque lo toca o porque rompe una regla), **no se deja anotado para después**: se le pregunta al usuario **dentro de las preguntas de esa misma spec, antes de que la apruebe**, si se refactoriza ahora (y qué alcance tiene) o se deja como está. Lo que el usuario decida queda escrito en la spec, en "Decisiones".
- Si una regla choca con una spec aprobada, manda la spec y se anota el motivo en la spec.

## Cómo se usa

1. **Al escribir código:** esta guía se carga desde `CLAUDE.md`; se aplica sin que haga falta pedirlo.
2. **"Revisa antes del push":** se aplica sobre los cambios pendientes (`git diff` contra `origin/main`, más lo que no esté commiteado) y se responde con **una tabla** — severidad, archivo, línea, ID de la regla, observación concreta — y un veredicto. Solo hechos verificables en el diff, sin especular. No hay pull requests: la revisión es antes del `push`.
3. **Qué se hace con los hallazgos:** 🔴 y 🟠 se corrigen antes del push; 🟡 se corrigen si es barato o se preguntan al usuario en la spec (ver Alcance) y, si se deja como está, se anotan en `docs/pending-fixes.md`; ℹ️ se mencionan.

**Severidades y veredicto**

| Nivel | Significado |
|---|---|
| 🔴 Crítico | Bloquea el push: seguridad, datos de otros usuarios, errores de compilación, dinero mal calculado |
| 🟠 Alto | Se corrige antes del push: rompe la arquitectura o una regla del equipo |
| 🟡 Medio | Se corrige o se anota como deuda |
| ℹ️ Menor | Se menciona, no bloquea |

Veredicto: 🔴 **No subir** si hay algún 🔴 o 🟠 sin resolver · 🟢 **Listo para subir** si solo hay 🟡 anotados o ℹ️.

---

## A. Capas del servidor

| ID | Nivel | Regla |
|---|---|---|
| A1 | 🟠 | Las acciones son finas: validan con Zod, llaman primero a `requireUserId()` y delegan a un servicio. Sin lógica de negocio en acciones ni en páginas |
| A2 | 🟠 | Las consultas y escrituras a la base viven solo en servicios; nunca en acciones, páginas ni componentes |
| A3 | 🔴 | Toda consulta filtra por `userId` (equivale a cuenta + `Deleted == null` de .NET) |
| A4 | 🟠 | Las escrituras de varios pasos van dentro de `db.transaction`; las lecturas no usan transacción |
| A5 | 🟡 | La lógica parecida repetida entre servicios o acciones se extrae a un helper o servicio compartido |
| A7 | 🟡 | Las fechas se manejan con los helpers de `src/lib/dates` y con `now` inyectable; sin `new Date()` suelto en la lógica |
| A8 | 🟡 | Los servicios son una fábrica `createXService(db)` más una instancia por defecto, para probarlos con PGlite |
| A9 | 🔴 | El dinero va en céntimos enteros; el formato se hace solo con `formatPen` |

## B. Base de datos

| ID | Nivel | Regla |
|---|---|---|
| B1 | 🔴 | Las migraciones son aditivas y compatibles hacia atrás, una por spec; se revisa el SQL y se aplican a Neon (con OK explícito) antes de desplegar |
| B2 | 🟠 | Las invariantes viven también en la base (CHECK, claves compuestas de propiedad, enums), además de Zod y del servicio |
| B3 | 🟠 | Se archiva en vez de borrar cuando hay historial; se borra solo lo que no tiene dependencias |
| B4 | 🟠 | Tablas nuevas: `user_id` obligatorio, índice por (`user_id`, fecha) si se listan por fecha, nombres en inglés `snake_case` |
| B5 | 🟠 | Nada de configuración en el código. Lo que **cada usuario puede cambiar** se guarda en `user_settings` (persistente y por usuario); los valores fijos de la app van a `constants/` del módulo o de `src/lib`; los secretos y las URLs, a variables de entorno |

## C. Errores y mensajes

| ID | Nivel | Regla |
|---|---|---|
| C1 | 🟠 | Los errores de negocio los define el servidor (`AppError` con mensaje seguro en español y `fieldErrors`); el front solo muestra lo que llega en el `ActionResult` |
| C2 | 🔴 | Nunca se exponen SQL, stack, ids ajenos ni valores del usuario en mensajes ni en registros (`safe-log`) |
| C3 | 🟡 | No se usa `try/catch` para el flujo normal; se captura solo para traducir el error o limpiar |
| C4 | 🟠 | Quien llama a una acción maneja el error (lo muestra) y expone `isLoading`; nunca solo `console.error` |

## D. Frontend: componentes y hooks

| ID | Nivel | Regla |
|---|---|---|
| D1 | 🟠 | El componente solo renderiza y dispara eventos; toda la lógica (estado, datos, transformaciones, errores) va en un hook `use*` |
| D2 | 🟠 | Flujo obligatorio: componente → hook → acción. Los componentes no importan acciones |
| D3 | 🟡 | Un hook, una responsabilidad; expone solo lo que la UI necesita (sin setters crudos) y nunca devuelve JSX |
| D4 | 🟡 | Los archivos con JSX son `.tsx` y sin JSX `.ts`; `hooks/` solo contiene hooks `useXxx`; una función pura es una utilidad, no un hook |
| D6 | 🟠 | Sin lógica de negocio ni transformación de datos dentro del JSX |
| D7 | 🟡 | La lógica reutilizable (formatos, cálculos, validaciones) va en `src/lib` o en una utilidad del módulo, no dentro de componentes ni hooks |
| D8 | 🟡 | Un módulo no importa componentes de otro módulo; si dos lo usan, sube a `components/shared` |
| D9 | 🟡 | Reutilizar antes de crear: buscar en `src/` y en shadcn antes de hacer un componente, hook o helper |
| D10 | 🟠 | No se edita `components/ui` ni `components/shared` para un solo consumidor; se extiende con una prop |
| D11 | 🟠 | Datos del servidor con TanStack Query: claves centralizadas, las mutaciones invalidan lo que cambian, sin copiar datos del servidor a `useState` |
| D12 | 🟠 | `useEffect` solo para sincronizar con sistemas externos: sin callback `async`, sin lógica de negocio, dependencias correctas y limpieza de temporizadores y listeners |
| D13 | 🟠 | No se muta el estado ni las props; sin estado derivado duplicado; no se guardan Promises en el estado |
| D14 | 🟡 | Las listas usan `key` estable (nunca el índice); las listas largas se paginan con el límite definido en el servidor |

## E. TypeScript y estilo de código

| ID | Nivel | Regla |
|---|---|---|
| E1 | 🔴 | Sin `any`, `as any` ni `as unknown as`, salvo justificado en un comentario |
| E2 | 🟡 | Props con tipo explícito; funciones exportadas de servicios y acciones con tipo de retorno explícito |
| E3 | 🟡 | Archivos en `kebab-case` con sufijos `.service`, `.schema`, `.actions`, `.types`; código en inglés, textos al usuario en español |
| E4 | 🟡 | Sin código comentado, `console.log`, TODO sin contexto ni imports sin usar |
| E5 | 🟠 | Los valores de negocio se comparan por código o clave (`systemKey`, id), nunca por el nombre visible |
| E6 | 🟠 | Sin números ni textos mágicos: constantes con nombre en `constants/` del módulo o en `src/lib` (tiempos, límites, umbrales) |

## F. UI y diseño

| ID | Nivel | Regla |
|---|---|---|
| F1 | 🟠 | Solo tokens semánticos (`bg-primary`, `text-income`…); sin hex, rgb ni paletas de Tailwind |
| F2 | 🟡 | Estilos con clases de Tailwind; `style={{}}` solo para valores dinámicos (ancho en %, transform) |
| F3 | 🟡 | Se usan los componentes de shadcn/ui y `shared`; sin etiquetas nativas (`<button>`, `<input>`, `<select>`) cuando hay equivalente; iconos de `lucide-react`, sin emojis |
| F4 | 🟠 | Accesibilidad: objetivos de 44 px, `aria-label` en iconos, foco visible, el estado también en texto, respetar `prefers-reduced-motion` |
| F5 | 🟡 | Todo texto de interfaz que se repite o que es un mensaje va en una constante del módulo, no suelto en el JSX. Moverlo no cambia la lógica: no hace falta probarlo en la app, bastan lint, tests y build |
| F6 | 🟠 | Toda ruta nueva: `metadata` con título, `loading.tsx`, `error.tsx`, entrada en `robots` si es privada y enlace en la navegación o en Ajustes |
| F7 | 🟡 | Mobile-first: comprobar 360, 768 y 1280 px; `min-w-0` en grillas con `truncate` |

## G. Seguridad y dependencias

| ID | Nivel | Regla |
|---|---|---|
| G1 | 🔴 | `userId` solo de Clerk en el servidor, nunca del cliente |
| G2 | 🔴 | Ningún secreto en el cliente: solo valores públicos con `NEXT_PUBLIC_`; nada de claves en el repositorio |
| G3 | 🔴 | Sin `dangerouslySetInnerHTML` ni input del usuario concatenado en URLs sin codificar |
| G4 | 🟡 | `package.json` y `package-lock.json` siempre juntos; el cambio de dependencias, en un commit aparte; ninguna librería nueva sin justificar |
| G5 | 🟡 | No se usa `npm audit fix --force`; los avisos se revisan antes de actuar |

## H. Calidad y flujo antes del push

| ID | Nivel | Regla |
|---|---|---|
| H1 | 🔴 | Antes de cada push: `npm run lint`, `npm run test` y `npm run build` en verde |
| H2 | 🟠 | Toda regla de negocio o servicio nuevo lleva test (PGlite con migraciones reales); los componentes, con Testing Library |
| H3 | 🟡 | Spec actualizada (`hecha` y notas), `BRIEF` al día, y ningún archivo temporal en el commit (páginas de prueba, scripts) |
| H4 | 🟡 | Commit atómico con mensaje convencional y atribución; las migraciones se aplican a Neon solo con OK explícito |
| H6 | 🟡 | Lo que no se corrige se anota en `docs/pending-fixes.md`, con el módulo, el problema, la regla, la fecha y el estado (sin PR) |

---

## Verificación rápida sobre los cambios

Comandos de apoyo para la revisión (sobre los archivos modificados; son pistas, no veredictos):

```bash
git diff origin/main -U0 | grep -nE '^\+.*(#[0-9a-fA-F]{3,8}\b|rgba?\()'          # F1: colores fijos
git diff origin/main -U0 | grep -nE '^\+.*(: any\b|as any|as unknown as)'           # E1
git diff origin/main -U0 | grep -nE '^\+.*(console\.log|style=\{\{)'                # E4, F2
git diff origin/main --name-only | grep -E 'package(-lock)?\.json'                  # G4
grep -rn "actions/" src --include=*.tsx -l | grep -v "test\|app/"                   # D2
```

`requireUserId()` en cada acción lo comprueba un test (`src/lib/actions-auth.test.ts`).

## Descartadas (no aplican a este stack)

`ControllerBase` y rutas `api/v1`, MediatR / CQRS, FluentValidation (usamos Zod), AutoMapper, `DeleteBehavior.NoAction` (usamos `restrict`), `EntityBase` y soft delete con `Deleted`, esquemas `gbl`/`inc`, proxies Refit, `DateTimeHelper`/`PageHelper` como clases, Fluent UI y `makeStyles`, Single-SPA y microfrontends, lógica por cliente, `AbortController` (TanStack Query ya cancela y las acciones no reciben `signal`) y todo lo que depende de pull requests (comentarios, perfiles de autores, memoria de revisiones).

Decididas aparte: la regla de devolver DTOs en las acciones (A6) y el límite de líneas por componente (D5) **no se adoptan**.
