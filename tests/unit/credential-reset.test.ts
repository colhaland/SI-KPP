import { describe, expect, it } from "vitest";
import {
  resetPasswordSchema,
  resetPinSchema,
  startCredentialResetSchema,
} from "../../modules/auth/credential-reset-schema";

describe("credential reset validation", () => {
  it("accepts a matching password within the sign-in length limit", () => {
    expect(
      resetPasswordSchema.safeParse({
        credential: "new-password",
        confirmation: "new-password",
      }).success,
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        credential: "short",
        confirmation: "short",
      }).success,
    ).toBe(false);
  });

  it("requires a matching six-digit PIN", () => {
    expect(
      resetPinSchema.safeParse({
        credential: "123456",
        confirmation: "123456",
      }).success,
    ).toBe(true);
    expect(
      resetPinSchema.safeParse({
        credential: "12345a",
        confirmation: "12345a",
      }).success,
    ).toBe(false);
    expect(
      resetPinSchema.safeParse({
        credential: "123456",
        confirmation: "654321",
      }).success,
    ).toBe(false);
  });

  it("requires explicit confirmation that identity was checked in person", () => {
    const userId = "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521";
    expect(
      startCredentialResetSchema.safeParse({
        userId,
        identityVerified: "true",
      }).success,
    ).toBe(true);
    expect(
      startCredentialResetSchema.safeParse({
        userId,
        identityVerified: "false",
      }).success,
    ).toBe(false);
  });
});
