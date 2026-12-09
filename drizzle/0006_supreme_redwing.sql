CREATE TABLE "pickup_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pickups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"idempotency_key" varchar(64) NOT NULL,
	"customer_id" uuid NOT NULL,
	"officer_id" uuid NOT NULL,
	"status_id" uuid NOT NULL,
	"customer_code_snapshot" varchar(32) NOT NULL,
	"member_name_snapshot" varchar(120) NOT NULL,
	"address_snapshot" text NOT NULL,
	"status_name_snapshot" varchar(80) NOT NULL,
	"note" text,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pickups" ADD CONSTRAINT "pickups_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickups" ADD CONSTRAINT "pickups_officer_id_users_id_fk" FOREIGN KEY ("officer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickups" ADD CONSTRAINT "pickups_status_id_pickup_statuses_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."pickup_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickups" ADD CONSTRAINT "pickups_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pickup_statuses_name_unique" ON "pickup_statuses" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "pickups_idempotency_key_unique" ON "pickups" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "pickups_officer_occurred_at_idx" ON "pickups" USING btree ("officer_id","occurred_at");--> statement-breakpoint
CREATE INDEX "pickups_customer_occurred_at_idx" ON "pickups" USING btree ("customer_id","occurred_at");