"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import { createPickupSchema } from "./schema";
import { createPickup, type PickupResult } from "./service";

export type PickupActionResult =
  | { ok: true; data: { pickupId: string; changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

export async function createPickupAction(
  formData: FormData,
): Promise<PickupActionResult> {
  const access = await requirePermission("collection.create");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = createPickupSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    customerCode: formData.get("customerCode"),
    statusId: formData.get("statusId"),
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Data pengangkutan tidak valid.",
      },
    };
  }

  const result: PickupResult = await createPickup(parsed.data, access.userId);
  if (result.ok && result.data.changed) revalidatePath("/field");
  return result;
}
