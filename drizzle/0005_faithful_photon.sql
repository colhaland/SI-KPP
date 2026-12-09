CREATE TABLE "customer_qr_scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid,
	"officer_id" uuid NOT NULL,
	"result" varchar(20) NOT NULL,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_qr_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "customer_qr_scans" ADD CONSTRAINT "customer_qr_scans_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_qr_scans" ADD CONSTRAINT "customer_qr_scans_officer_id_users_id_fk" FOREIGN KEY ("officer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_qr_tokens" ADD CONSTRAINT "customer_qr_tokens_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customer_qr_scans_customer_scanned_at_idx" ON "customer_qr_scans" USING btree ("customer_id","scanned_at");--> statement-breakpoint
CREATE INDEX "customer_qr_scans_officer_scanned_at_idx" ON "customer_qr_scans" USING btree ("officer_id","scanned_at");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_qr_tokens_token_hash_unique" ON "customer_qr_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "customer_qr_tokens_customer_active_idx" ON "customer_qr_tokens" USING btree ("customer_id","active");