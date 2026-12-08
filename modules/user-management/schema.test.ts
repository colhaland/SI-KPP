import { describe, expect, it } from "vitest";
import { updateUserRolesSchema, updateUserStatusSchema } from "./schema";

describe("user role assignment schema", () => {
  it("accepts unique role assignments and normalizes the reason", () => {
    const result = updateUserRolesSchema.safeParse({
      userId: "3d463a68-7853-4f4a-9b35-630f3c6b5d46",
      roleIds: ["e87f899d-a88e-46da-a2f3-37bf4e981a1d"],
      reason: "  Penyesuaian tugas  ",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.reason).toBe("Penyesuaian tugas");
  });

  it("rejects malformed or duplicate role IDs", () => {
    expect(
      updateUserRolesSchema.safeParse({
        userId: "not-a-uuid",
        roleIds: [],
      }).success,
    ).toBe(false);
    const roleId = "e87f899d-a88e-46da-a2f3-37bf4e981a1d";
    expect(
      updateUserRolesSchema.safeParse({
        userId: "3d463a68-7853-4f4a-9b35-630f3c6b5d46",
        roleIds: [roleId, roleId],
      }).success,
    ).toBe(false);
  });

  it("parses account activation state and rejects arbitrary status values", () => {
    expect(
      updateUserStatusSchema.parse({
        userId: "3d463a68-7853-4f4a-9b35-630f3c6b5d46",
        active: "false",
      }).active,
    ).toBe(false);
    expect(
      updateUserStatusSchema.safeParse({
        userId: "3d463a68-7853-4f4a-9b35-630f3c6b5d46",
        active: "inactive",
      }).success,
    ).toBe(false);
  });
});
