import { describe, expect, it } from "vitest";
import { auditFilterSchema } from "./schema";

describe("audit filters", () => {
  it("accepts a valid inclusive date range", () => {
    expect(
      auditFilterSchema.safeParse({ from: "2026-02-01", to: "2026-02-28", page: "2" }).success,
    ).toBe(true);
  });

  it("rejects impossible dates and reversed ranges", () => {
    expect(auditFilterSchema.safeParse({ from: "2026-02-30" }).success).toBe(false);
    expect(auditFilterSchema.safeParse({ from: "2026-02-20", to: "2026-02-01" }).success).toBe(false);
  });
});
