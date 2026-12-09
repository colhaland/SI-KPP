CREATE TABLE "bill_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(40) NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"idempotency_key" varchar(64) NOT NULL,
	"customer_id" uuid NOT NULL,
	"service_type_id" uuid NOT NULL,
	"status_id" uuid NOT NULL,
	"period" varchar(7) NOT NULL,
	"due_date" timestamp with time zone NOT NULL,
	"amount_snapshot" bigint NOT NULL,
	"service_name_snapshot" varchar(80) NOT NULL,
	"status_name_snapshot" varchar(40) NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_tariffs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_type_id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"effective_from" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_service_type_id_service_types_id_fk" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_status_id_bill_statuses_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."bill_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_tariffs" ADD CONSTRAINT "service_tariffs_service_type_id_service_types_id_fk" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_tariffs" ADD CONSTRAINT "service_tariffs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bill_statuses_name_unique" ON "bill_statuses" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "bills_idempotency_key_unique" ON "bills" USING btree ("idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "bills_customer_service_period_unique" ON "bills" USING btree ("customer_id","service_type_id","period");--> statement-breakpoint
CREATE INDEX "bills_customer_created_at_idx" ON "bills" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "service_tariffs_active_idx" ON "service_tariffs" USING btree ("service_type_id","effective_from");--> statement-breakpoint
CREATE UNIQUE INDEX "service_types_name_unique" ON "service_types" USING btree ("name");