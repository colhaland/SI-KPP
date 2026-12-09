import { describe, expect, it } from "vitest";
import { createBillSchema, createServiceTariffSchema } from "./schema";

describe("billing date validation", () => {
  const billInput = {
    idempotencyKey: "billing-request-key-123",
    customerCode: "P-TEST12345",
    serviceTypeId: "134c3cff-e5fd-48ad-bbc5-8ac76c529f2b",
    period: "2026-02",
    dueDate: "2026-02-28",
  };

  it("accepts valid calendar periods and due dates", () => {
    expect(createBillSchema.safeParse(billInput).success).toBe(true);
  });

  it("rejects normalized invalid months and days", () => {
    expect(createBillSchema.safeParse({ ...billInput, period: "2026-13" }).success).toBe(false);
    expect(createBillSchema.safeParse({ ...billInput, dueDate: "2026-02-31" }).success).toBe(false);
  });

  it("rejects invalid effective local date-times", () => {
    expect(createServiceTariffSchema.safeParse({
      serviceTypeId: billInput.serviceTypeId,
      amount: "25000",
      effectiveFrom: "2026-02-30T12:00",
    }).success).toBe(false);
  });
});
