ALTER TABLE "users" ADD COLUMN "credential_reset_token_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "credential_reset_expires_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "users_credential_reset_token_hash_unique" ON "users" USING btree ("credential_reset_token_hash");