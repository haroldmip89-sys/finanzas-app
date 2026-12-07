CREATE TABLE "faq_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"position" integer NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"pose" text DEFAULT 'happy' NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "faq_entries_pose_allowed" CHECK ("faq_entries"."pose" in ('happy', 'celebrating', 'thinking', 'worried', 'sleeping', 'rich', 'cool')),
	CONSTRAINT "faq_entries_text_not_empty" CHECK (char_length(trim("faq_entries"."question")) > 0 and char_length(trim("faq_entries"."answer")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "faq_entries_position_unique" ON "faq_entries" USING btree ("position");
--> statement-breakpoint
INSERT INTO "faq_entries" ("position", "question", "answer", "pose") VALUES
	(1, '¿Por dónde empiezo?', 'Sigue el orden de Ajustes → Primeros pasos: 1) crea tus cuentas con su saldo inicial, 2) agrega las categorías que quieras, 3) asigna el presupuesto del mes y listo. Después anota a diario tus gastos e ingresos. Metas, tarjetas de crédito y transferencias son opcionales.', 'cool'),
	(2, '¿Qué es el dinero disponible?', 'Es tu dinero líquido (efectivo y cuentas) menos la deuda de tus tarjetas de crédito y lo que tienes reservado en metas. Es lo que de verdad puedes gastar hoy sin quedarte corto.', 'rich'),
	(3, '¿Qué diferencia hay entre una cuenta y una categoría?', 'La cuenta es dónde está tu dinero (efectivo, banco, tarjeta). La categoría es en qué lo gastas o de dónde viene (Alimentación, Sueldo...). Cada movimiento usa una cuenta y una categoría.', 'happy'),
	(4, '¿Para qué sirve el presupuesto del mes?', 'Fija cuánto piensas gastar en cada categoría. Yupi! te muestra cuánto llevas, cuánto te queda y te avisa cuando te pasas. Lo creas de una sola vez en Ahorros → Presupuestos.', 'thinking'),
	(5, '¿Qué es calibrar el saldo?', 'Si el saldo de una cuenta en la app no coincide con el real, escribes el saldo real y Yupi! registra un solo ajuste por la diferencia. Ese ajuste no cuenta como ingreso ni como gasto.', 'thinking'),
	(6, '¿Qué es una compra evitada y una pospuesta?', 'Una compra evitada es algo que decidiste no comprar: suma a lo que llevas sin gastar. Una pospuesta es una compra que vas a pensar: Yupi! te la recuerda y solo pasa a evitada cuando tú lo confirmas.', 'celebrating'),
	(7, '¿Qué es la compra consciente?', 'Es una pausa opcional antes de una compra grande. Cuando un gasto llega al límite que tú fijas en Ajustes → Compra consciente, Yupi! te pregunta si quieres pensarlo. Nunca te obliga ni te bloquea.', 'worried'),
	(8, '¿Cómo registro el pago de una tarjeta de crédito?', 'Con una transferencia de tipo Pagar tarjeta, desde la cuenta con la que pagas. Así baja la deuda de la tarjeta y el pago no se cuenta como un gasto otra vez.', 'rich'),
	(9, '¿Puedo ocultar mi saldo?', 'Sí. Toca el ojo de la tarjeta de dinero disponible en Inicio: los importes se cubren con asteriscos. Se guarda solo en este dispositivo.', 'cool'),
	(10, '¿Mis datos están seguros? ¿Puedo instalar la app?', 'Cada dato es solo tuyo: nadie más puede verlo. Y sí, puedes instalar Yupi! en tu teléfono desde el menú del navegador (Añadir a la pantalla de inicio).', 'happy');
