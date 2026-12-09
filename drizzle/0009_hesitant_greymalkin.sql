ALTER TABLE "bill_statuses" ADD COLUMN "code" varchar(40) NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "bill_statuses_code_unique" ON "bill_statuses" USING btree ("code");