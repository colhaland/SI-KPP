CREATE TABLE "audit_exports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_by" uuid NOT NULL,
	"filters" jsonb NOT NULL,
	"status" varchar(20) DEFAULT 'queued' NOT NULL,
	"file_key" varchar(120),
	"error_code" varchar(60),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "audit_exports" ADD CONSTRAINT "audit_exports_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_exports_created_by_created_at_idx" ON "audit_exports" USING btree ("created_by","created_at");--> statement-breakpoint
CREATE INDEX "audit_exports_status_created_at_idx" ON "audit_exports" USING btree ("status","created_at");