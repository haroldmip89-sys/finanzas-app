CREATE TABLE "glossary_terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"position" integer NOT NULL,
	"term" text NOT NULL,
	"definition" text NOT NULL,
	"pose" text DEFAULT 'happy' NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "glossary_terms_pose_allowed" CHECK ("glossary_terms"."pose" in ('happy', 'celebrating', 'thinking', 'worried', 'sleeping', 'rich', 'cool')),
	CONSTRAINT "glossary_terms_text_not_empty" CHECK (char_length(trim("glossary_terms"."term")) > 0 and char_length(trim("glossary_terms"."definition")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "glossary_terms_position_unique" ON "glossary_terms" USING btree ("position");
--> statement-breakpoint
INSERT INTO "glossary_terms" ("position", "term", "definition", "pose") VALUES
	(1, 'Saldo de una cuenta', 'Lo que tiene (o debe) esa cuenta hoy: su saldo inicial más los ingresos, menos los gastos, más o menos las transferencias y los ajustes. Una tarjeta de crédito es deuda, no dinero.', 'happy'),
	(2, 'Saldo inicial', 'Con lo que empieza una cuenta en Yupi!. Es el punto de partida de la cuenta, no un ingreso del período.', 'happy'),
	(3, 'Dinero disponible', 'Una estimación de lo que puedes gastar: tu dinero líquido menos la deuda de tus tarjetas. Las cuentas con "Incluir en dinero disponible" apagado, como la Alcancía, quedan fuera.', 'rich'),
	(4, 'Período', 'El rango de fechas del balance. Empieza el día que eliges en Ajustes → Período del balance (del 1 al 28) y termina el día anterior del mes siguiente.', 'thinking'),
	(5, 'Balance del período', 'Ingresos menos gastos del período. Si es positivo, ingresaste más de lo que gastaste. No significa que tengas ese dinero libre: eso depende de tus saldos.', 'thinking'),
	(6, 'Ingresos y gastos', 'Lo que entra y lo que sale. Las transferencias entre tus cuentas y los ajustes de saldo no cuentan como ingreso ni como gasto.', 'cool'),
	(7, 'Presupuesto', 'El límite que te pones para gastar en una categoría durante un mes. Es una guía para controlarte, no dinero guardado.', 'thinking'),
	(8, 'Presupuesto restante', 'Lo que te queda del límite de una categoría: el límite menos lo que ya gastaste en ella.', 'thinking'),
	(9, 'Transferencia', 'Mover dinero entre tus propias cuentas. Baja una y sube la otra; no es un gasto ni un ingreso.', 'happy'),
	(10, 'Pagar tarjeta', 'Una transferencia desde una cuenta tuya hacia la tarjeta: baja la deuda sin contarse como un gasto otra vez.', 'rich'),
	(11, 'Calibrar saldo', 'Corregir el saldo de una cuenta para que coincida con el real. Yupi! guarda un solo ajuste por la diferencia, que no es ingreso ni gasto.', 'worried'),
	(12, 'Alcancía', 'Una de tus cuentas que apartas para ahorrar. Su saldo es el saldo real de esa cuenta; reservar es una transferencia a ella. Queda fuera del dinero disponible.', 'rich'),
	(13, 'Reservar', 'Mover dinero de una cuenta a tu Alcancía con una transferencia real, sin pasar de lo que tiene la cuenta.', 'rich'),
	(14, 'Cierre del período', 'Revisar el balance de un período terminado y decidir cuánto reservar. Queda guardado en el historial y puedes verlo desde la campana.', 'celebrating'),
	(15, 'Disponible sin reservar', 'La parte positiva del balance de un cierre que no reservaste. Solo explica tu decisión: no es una cuenta ni suma saldo.', 'thinking'),
	(16, 'Meta de ahorro', 'Un objetivo con aportes y una barra de avance. Los aportes no mueven tu dinero ni cambian tus saldos.', 'celebrating'),
	(17, 'Compra evitada y pospuesta', 'Evitada: decidiste no comprar y suma a lo que llevas sin gastar. Pospuesta: la vas a pensar, y solo pasa a evitada cuando tú lo confirmas.', 'celebrating'),
	(18, 'Compra consciente', 'Una pausa opcional antes de una compra grande, con el límite que tú fijas. Nunca te bloquea.', 'worried');
