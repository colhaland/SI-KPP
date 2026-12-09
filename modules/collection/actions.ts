"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import {
  createCollectionSchema,
  createWasteTypeSchema,
  createWasteTariffSchema,
} from "./schema";
import {
  createCollection,
  createWasteTariff,
  createWasteType,
  type CollectionResult,
} from "./service";

export type CollectionActionResult =
  | { ok: true; data: { collectionId: string; totalContribution: number; changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

export async function createCollectionAction(
  formData: FormData,
): Promise<CollectionActionResult> {
  const access = await requirePermission("collection.create");
  if (!access.ok) return { ok: false, error: access.error };
  const items = Array.from(formData.keys())
    .filter((key) => key.endsWith("_quantity"))
    .map((key) => ({
      wasteTypeId: key.slice(0, -"_quantity".length),
      quantity: String(formData.get(key) ?? ""),
    }));
  const parsed = createCollectionSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    customerCode: formData.get("customerCode"),
    items,
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Data pengumpulan tidak valid." } };
  }
  const result: CollectionResult = await createCollection(parsed.data, access.userId);
  if (result.ok && result.data.changed) revalidatePath("/field");
  return result;
}

export async function createWasteTypeAction(formData: FormData) {
  const access = await requirePermission("waste.create");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = createWasteTypeSchema.safeParse({
    name: formData.get("name"),
    unit: formData.get("unit"),
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Jenis limbah tidak valid." } };
  }
  const result = await createWasteType(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/waste-types");
  return result;
}

export async function createWasteTariffAction(formData: FormData) {
  const access = await requirePermission("waste.update");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = createWasteTariffSchema.safeParse({
    wasteTypeId: formData.get("wasteTypeId"),
    pricePerUnit: formData.get("pricePerUnit"),
    effectiveFrom: formData.get("effectiveFrom"),
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Tarif limbah tidak valid." } };
  }
  const result = await createWasteTariff(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/waste-types");
  return result;
}
