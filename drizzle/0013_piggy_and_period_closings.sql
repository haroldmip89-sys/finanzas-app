CREATE TABLE "period_closings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"period_from" date NOT NULL,
	"period_to" date NOT NULL,
	"start_day" integer NOT NULL,
	"income_cents" bigint NOT NULL,
	"expense_cents" bigint NOT NULL,
	"balance_cents" bigint NOT NULL,
	"reserved_cents" bigint DEFAULT 0 NOT NULL,
	"source_account_id" uuid,
	"piggy_account_id" uuid,
	"transfer_id" uuid,
	"seen_at" timestamp with time zone,
	"notification_dismissed_at" timestamp with time zone,
	"reverted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "period_closings_range" CHECK ("period_closings"."period_from" <= "period_closings"."period_to"),
	CONSTRAINT "period_closings_reserved_valid" CHECK ("period_closings"."reserved_cents" >= 0 and "period_closings"."reserved_cents" <= greatest("period_closings"."balance_cents", 0)),
	CONSTRAINT "period_closings_transfer_matches" CHECK (("period_closings"."reserved_cents" > 0) = ("period_closings"."transfer_id" is not null) or "period_closings"."reverted_at" is not null),
	CONSTRAINT "period_closings_accounts_when_reserved" CHECK ("period_closings"."reserved_cents" = 0 or ("period_closings"."source_account_id" is not null and "period_closings"."piggy_account_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_id_user_unique" UNIQUE("id","user_id");--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "piggy_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "piggy_account_id" uuid;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "closing_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "closing_enabled_at" date;--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_source_owner_fk" FOREIGN KEY ("source_account_id","user_id") REFERENCES "public"."accounts"("id","user_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_piggy_owner_fk" FOREIGN KEY ("piggy_account_id","user_id") REFERENCES "public"."accounts"("id","user_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_transfer_owner_fk" FOREIGN KEY ("transfer_id","user_id") REFERENCES "public"."transfers"("id","user_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "period_closings_user_period_unique" ON "period_closings" USING btree ("user_id","period_from") WHERE "period_closings"."reverted_at" is null;--> statement-breakpoint
CREATE INDEX "period_closings_user_period_idx" ON "period_closings" USING btree ("user_id","period_from" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_piggy_owner_fk" FOREIGN KEY ("piggy_account_id","user_id") REFERENCES "public"."accounts"("id","user_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_piggy_needs_account" CHECK ("user_settings"."piggy_enabled" = false or "user_settings"."piggy_account_id" is not null);