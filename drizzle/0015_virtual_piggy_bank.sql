CREATE TABLE "piggy_movements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"amount_cents" bigint NOT NULL,
	"date" date NOT NULL,
	"note" text,
	"closing_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "piggy_movements_kind_allowed" CHECK ("piggy_movements"."kind" in ('reserve', 'release')),
	CONSTRAINT "piggy_movements_amount_positive" CHECK ("piggy_movements"."amount_cents" > 0),
	CONSTRAINT "piggy_movements_closing_is_reserve" CHECK ("piggy_movements"."closing_id" is null or "piggy_movements"."kind" = 'reserve')
);
--> statement-breakpoint
ALTER TABLE "period_closings" DROP CONSTRAINT "period_closings_transfer_matches";--> statement-breakpoint
ALTER TABLE "period_closings" DROP CONSTRAINT "period_closings_accounts_when_reserved";--> statement-breakpoint
ALTER TABLE "user_settings" DROP CONSTRAINT "user_settings_piggy_needs_account";--> statement-breakpoint
ALTER TABLE "period_closings" ADD COLUMN "reserved_virtual" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "piggy_kind" text DEFAULT 'account' NOT NULL;--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_id_user_unique" UNIQUE("id","user_id");--> statement-breakpoint
ALTER TABLE "piggy_movements" ADD CONSTRAINT "piggy_movements_closing_owner_fk" FOREIGN KEY ("closing_id","user_id") REFERENCES "public"."period_closings"("id","user_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "piggy_movements_user_date_idx" ON "piggy_movements" USING btree ("user_id","date" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_virtual_no_transfer" CHECK (not "period_closings"."reserved_virtual" or "period_closings"."transfer_id" is null);--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_transfer_matches" CHECK (("period_closings"."reserved_cents" > 0 and not "period_closings"."reserved_virtual") = ("period_closings"."transfer_id" is not null) or "period_closings"."reverted_at" is not null);--> statement-breakpoint
ALTER TABLE "period_closings" ADD CONSTRAINT "period_closings_accounts_when_reserved" CHECK ("period_closings"."reserved_cents" = 0 or "period_closings"."reserved_virtual" or ("period_closings"."source_account_id" is not null and "period_closings"."piggy_account_id" is not null));--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_piggy_kind_allowed" CHECK ("user_settings"."piggy_kind" in ('account', 'virtual'));--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_piggy_matches_kind" CHECK ("user_settings"."piggy_enabled" = false
        or ("user_settings"."piggy_kind" = 'account' and "user_settings"."piggy_account_id" is not null)
        or ("user_settings"."piggy_kind" = 'virtual' and "user_settings"."piggy_account_id" is null));