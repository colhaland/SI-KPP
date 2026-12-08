import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentSession = vi.hoisted(() => vi.fn());

vi.mock("../auth/session", () => ({ getCurrentSession }));

import { requireAnyPermission, requirePermission } from "./require-permission";

describe("requirePermission", () => {
  beforeEach(() => {
    getCurrentSession.mockReset();
  });

  it("denies missing sessions", async () => {
    getCurrentSession.mockResolvedValue(null);

    await expect(requirePermission("audit.view")).resolves.toMatchObject({
      ok: false,
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("denies signed-in users without the requested permission", async () => {
    getCurrentSession.mockResolvedValue({
      user: { id: "user-without-audit" },
      permissions: ["configuration.view"],
    });

    await expect(requirePermission("audit.view")).resolves.toMatchObject({
      ok: false,
      error: { code: "FORBIDDEN" },
    });
  });

  it("returns the authenticated user when permission is present", async () => {
    getCurrentSession.mockResolvedValue({
      user: { id: "audit-user" },
      permissions: ["audit.view"],
    });

    await expect(requirePermission("audit.view")).resolves.toEqual({
      ok: true,
      userId: "audit-user",
    });
  });

  it("allows access when any requested permission is present", async () => {
    getCurrentSession.mockResolvedValue({
      user: { id: "user-manager" },
      permissions: ["user.manage"],
    });

    await expect(requireAnyPermission("configuration.view", "user.manage")).resolves.toEqual({
      ok: true,
      userId: "user-manager",
    });
  });
});
