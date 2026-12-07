ALTER TABLE "user_settings" ADD COLUMN "period_start_day" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_period_start_day_range" CHECK ("user_settings"."period_start_day" between 1 and 28);
--> statement-breakpoint
INSERT INTO "faq_entries" ("position", "question", "answer", "pose") VALUES
	(23, '¿Por qué mi balance es del período y no del mes?', 'El Balance del período suma tus ingresos y gastos desde el día que tú eliges hasta el día anterior del mes siguiente. Si cobras a fin de mes, con el mes calendario tu balance estaría en negativo casi todo el mes hasta que llega el pago; si eliges como inicio tu día de cobro (por ejemplo el 28), el período empieza con tu sueldo y el balance refleja mejor cómo vas. Lo cambias en Ajustes → Período del balance (del día 1 al 28). Solo afecta a esa tarjeta: los presupuestos, los gráficos de Inicio y el resumen semanal siguen por mes calendario.', 'thinking');
