ALTER TABLE "payments" ADD COLUMN "bill_status_before_payment_id" uuid;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "bill_status_before_payment_name_snapshot" varchar(40);--> statement-breakpoint
UPDATE "payments" AS payment
SET
	"bill_status_before_payment_id" = CASE
		WHEN bill_status.code = 'paid' THEN COALESCE(unpaid_status.id, bill.status_id)
		ELSE bill.status_id
	END,
	"bill_status_before_payment_name_snapshot" = CASE
		WHEN bill_status.code = 'paid' THEN COALESCE(unpaid_status.name, bill.status_name_snapshot)
		ELSE bill.status_name_snapshot
	END
FROM "bills" AS bill
INNER JOIN "bill_statuses" AS bill_status ON bill_status.id = bill.status_id
LEFT JOIN "bill_statuses" AS unpaid_status ON unpaid_status.code = 'unpaid'
WHERE payment.bill_id = bill.id;--> statement-breakpoint
ALTER TABLE "payments" ALTER COLUMN "bill_status_before_payment_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ALTER COLUMN "bill_status_before_payment_name_snapshot" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_bill_status_before_payment_id_bill_statuses_id_fk" FOREIGN KEY ("bill_status_before_payment_id") REFERENCES "public"."bill_statuses"("id") ON DELETE no action ON UPDATE no action;