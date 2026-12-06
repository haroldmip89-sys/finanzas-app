CREATE TABLE "entry_batches" (
	"user_id" text NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entry_batches_user_id_idempotency_key_pk" PRIMARY KEY("user_id","idempotency_key")
);
