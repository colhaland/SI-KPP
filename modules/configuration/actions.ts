"use server";

import { requirePermission } from "../../server/rbac/require-permission";
import { createSettingVersion } from "./service";
import { settingVersionSchema } from "./schema";

export type SettingActionResult =
  | { ok: true }
  | { ok: false; error: { code: string; message: string } };

export async function createSettingVersionAction(
  formData: FormData,
): Promise<SettingActionResult> {
  const access = await requirePermission("configuration.update");
  if (!access.ok) {
    return { ok: false, error: access.error };
  }

  const parsed = settingVersionSchema.safeParse({
    key: formData.get("key"),
    value: formData.get("value"),
    effectiveFrom: formData.get("effectiveFrom"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Data konfigurasi tidak valid.",
      },
    };
  }

  return createSettingVersion(parsed.data, access.userId);
}
