import { describe, expect, it } from "vitest";
import { settingVersionSchema } from "./schema";

describe("settingVersionSchema", () => {
  const validInput = {
    key: "service.rate",
    value: '"value"',
    effectiveFrom: "2026-12-08T12:00",
    reason: "",
  };

  it("accepts a valid JSON setting version", () => {
    expect(settingVersionSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejects malformed JSON and missing effective date", () => {
    expect(settingVersionSchema.safeParse({ ...validInput, value: "not-json" }).success).toBe(false);
    expect(settingVersionSchema.safeParse({ ...validInput, effectiveFrom: "" }).success).toBe(false);
  });
});
