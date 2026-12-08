import { describe, expect, it } from "vitest";
import {
  createPermissionSchema,
  createRoleSchema,
  updateRolePermissionsSchema,
} from "./schema";

describe("access control schemas", () => {
  it("normalizes role names and rejects blank names", () => {
    expect(createRoleSchema.parse({ name: "  Petugas Baru  " }).name).toBe("Petugas Baru");
    expect(createRoleSchema.safeParse({ name: "   " }).success).toBe(false);
  });

  it("accepts permission identifiers in domain.action format only", () => {
    expect(createPermissionSchema.safeParse({ name: "member.approve" }).success).toBe(true);
    expect(createPermissionSchema.safeParse({ name: "Member Approve" }).success).toBe(false);
    expect(createPermissionSchema.safeParse({ name: "member" }).success).toBe(false);
  });

  it("rejects duplicate permission assignments", () => {
    const permissionId = "e87f899d-a88e-46da-a2f3-37bf4e981a1d";
    expect(
      updateRolePermissionsSchema.safeParse({
        roleId: "3d463a68-7853-4f4a-9b35-630f3c6b5d46",
        permissionIds: [permissionId, permissionId],
      }).success,
    ).toBe(false);
  });
});
