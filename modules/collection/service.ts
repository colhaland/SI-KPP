import { and, asc, desc, eq, lte } from "drizzle-orm";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  collectionItems,
  collections,
  customers,
  members,
  wasteTypes,
  wasteTypeTariffs,
} from "../../server/db/schema";
import type { CreateCollectionInput, createWasteTypeSchema, createWasteTariffSchema } from "./schema";

export type CollectionResult =
  | { ok: true; data: { collectionId: string; totalContribution: number; changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

export async function getWasteTypes() {
  return db
    .select({ id: wasteTypes.id, name: wasteTypes.name, unit: wasteTypes.unit })
    .from(wasteTypes)
    .where(eq(wasteTypes.active, true))
    .orderBy(asc(wasteTypes.name));
}

export async function getWasteTypeTariffs() {
  const types = await getWasteTypes();
  const now = new Date();
  const entries = await Promise.all(types.map(async (type) => {
    const [tariff] = await db
      .select({
        id: wasteTypeTariffs.id,
        pricePerUnit: wasteTypeTariffs.pricePerUnit,
        effectiveFrom: wasteTypeTariffs.effectiveFrom,
      })
      .from(wasteTypeTariffs)
      .where(and(
        eq(wasteTypeTariffs.wasteTypeId, type.id),
        lte(wasteTypeTariffs.effectiveFrom, now),
      ))
      .orderBy(desc(wasteTypeTariffs.effectiveFrom))
      .limit(1);
    return { ...type, tariff };
  }));
  return entries;
}

export async function getOfficerCollections(officerId: string) {
  return db
    .select({
      id: collections.id,
      totalContribution: collections.totalContribution,
      occurredAt: collections.occurredAt,
    })
    .from(collections)
    .where(eq(collections.officerId, officerId))
    .orderBy(desc(collections.occurredAt))
    .limit(25);
}

export async function getMemberCollections(userId: string) {
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.userId, userId))
    .limit(1);
  if (!member) return [];
  const [customer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.memberId, member.id))
    .limit(1);
  if (!customer) return [];
  return db
    .select({
      id: collections.id,
      totalContribution: collections.totalContribution,
      occurredAt: collections.occurredAt,
    })
    .from(collections)
    .where(eq(collections.customerId, customer.id))
    .orderBy(desc(collections.occurredAt))
    .limit(25);
}

export async function createWasteType(
  input: z.infer<typeof createWasteTypeSchema>,
  actorId: string,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: wasteTypes.id })
      .from(wasteTypes)
      .where(eq(wasteTypes.name, input.name))
      .limit(1);
    if (existing) {
      return { ok: false as const, error: { code: "WASTE_TYPE_EXISTS", message: "Jenis limbah tersebut sudah ada." } };
    }
    const [created] = await tx
      .insert(wasteTypes)
      .values({ name: input.name, unit: input.unit, active: true })
      .returning({ id: wasteTypes.id });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "waste.create",
      entityType: "waste_type",
      entityId: created.id,
      afterValue: { name: input.name, unit: input.unit, active: true },
    });
    return { ok: true as const, data: { changed: true } };
  });
}

function parseJakartaTime(value: string) {
  const date = new Date(`${value}:00+07:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Waktu efektif tidak valid.");
  return date;
}

export async function createWasteTariff(
  input: z.infer<typeof createWasteTariffSchema>,
  actorId: string,
) {
  const effectiveFrom = parseJakartaTime(input.effectiveFrom);
  if (!Number.isSafeInteger(Number(input.pricePerUnit))) {
    return { ok: false as const, error: { code: "PRICE_TOO_LARGE", message: "Harga satuan melebihi batas yang didukung." } };
  }
  const price = Number(input.pricePerUnit);
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.wasteTypeId}))`);
    const [type] = await tx
      .select({ id: wasteTypes.id, name: wasteTypes.name, active: wasteTypes.active })
      .from(wasteTypes)
      .where(eq(wasteTypes.id, input.wasteTypeId))
      .limit(1);
    if (!type?.active) {
      return { ok: false as const, error: { code: "WASTE_TYPE_MISSING", message: "Jenis limbah tidak ditemukan atau tidak aktif." } };
    }

    const [existing] = await tx
      .select({ id: wasteTypeTariffs.id })
      .from(wasteTypeTariffs)
      .where(and(
        eq(wasteTypeTariffs.wasteTypeId, type.id),
        eq(wasteTypeTariffs.effectiveFrom, effectiveFrom),
      ))
      .limit(1);
    if (existing) {
      return { ok: false as const, error: { code: "TARIFF_EXISTS", message: "Tarif pada waktu efektif tersebut sudah ada." } };
    }

    const [previous] = await tx
      .select({ pricePerUnit: wasteTypeTariffs.pricePerUnit, effectiveFrom: wasteTypeTariffs.effectiveFrom })
      .from(wasteTypeTariffs)
      .where(and(
        eq(wasteTypeTariffs.wasteTypeId, type.id),
        lte(wasteTypeTariffs.effectiveFrom, effectiveFrom),
      ))
      .orderBy(desc(wasteTypeTariffs.effectiveFrom))
      .limit(1);

    const [created] = await tx
      .insert(wasteTypeTariffs)
      .values({
        wasteTypeId: type.id,
        pricePerUnit: price,
        effectiveFrom,
        createdBy: actorId,
      })
      .returning({ id: wasteTypeTariffs.id });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "waste.tariff_create",
      entityType: "waste_type_tariff",
      entityId: String(created.id),
      beforeValue: previous
        ? { pricePerUnit: previous.pricePerUnit, effectiveFrom: previous.effectiveFrom.toISOString() }
        : null,
      afterValue: { wasteTypeId: type.id, pricePerUnit: price, effectiveFrom: effectiveFrom.toISOString() },
    });
    return { ok: true as const, data: { changed: true } };
  });
}

export async function createCollection(
  input: CreateCollectionInput,
  officerId: string,
): Promise<CollectionResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`);
    const [existing] = await tx
      .select({ id: collections.id, totalContribution: collections.totalContribution })
      .from(collections)
      .where(eq(collections.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (existing) {
      return {
        ok: true,
        data: {
          collectionId: existing.id,
          totalContribution: existing.totalContribution,
          changed: false,
        },
      };
    }

    const [customer] = await tx
      .select({
        id: customers.id,
        active: customers.active,
      })
      .from(customers)
      .where(eq(customers.customerCode, input.customerCode))
      .limit(1);
    if (!customer) {
      return { ok: false, error: { code: "CUSTOMER_NOT_FOUND", message: "Kode pelanggan tidak ditemukan." } };
    }
    if (!customer.active) {
      return { ok: false, error: { code: "CUSTOMER_INACTIVE", message: "Pelanggan tidak aktif." } };
    }

    const occurredAt = new Date();
    const items: {
      wasteTypeId: string;
      wasteNameSnapshot: string;
      unitSnapshot: string;
      quantity: string;
      pricePerUnitSnapshot: number;
      contribution: number;
    }[] = [];
    let totalContribution = 0;

    for (const item of input.items) {
      const [type] = await tx
        .select({ id: wasteTypes.id, name: wasteTypes.name, unit: wasteTypes.unit, active: wasteTypes.active })
        .from(wasteTypes)
        .where(eq(wasteTypes.id, item.wasteTypeId))
        .limit(1);
      if (!type?.active) {
        return { ok: false, error: { code: "WASTE_TYPE_MISSING", message: "Jenis limbah tidak ditemukan atau tidak aktif." } };
      }
      const [tariff] = await tx
        .select({ pricePerUnit: wasteTypeTariffs.pricePerUnit })
        .from(wasteTypeTariffs)
        .where(and(
          eq(wasteTypeTariffs.wasteTypeId, type.id),
          lte(wasteTypeTariffs.effectiveFrom, occurredAt),
        ))
        .orderBy(desc(wasteTypeTariffs.effectiveFrom))
        .limit(1);
      if (!tariff) {
        return {
          ok: false,
          error: { code: "TARIFF_MISSING", message: `Tarif untuk ${type.name} belum diatur.` },
        };
      }

      const quantity = item.quantity.replace(",", ".");
      const quantityParts = quantity.split(".");
      const wholePart = quantityParts[0] ?? "0";
      const fractionalPart = (quantityParts[1] ?? "").padEnd(3, "0").slice(0, 3);
      const exactQuantity = BigInt(wholePart) * BigInt(1000) + BigInt(fractionalPart || "0");
      const contribution = (exactQuantity * BigInt(tariff.pricePerUnit)) / BigInt(1000);
      const contributionNumber = Number(contribution);
      if (!Number.isSafeInteger(contributionNumber)) {
        return { ok: false, error: { code: "CONTRIBUTION_TOO_LARGE", message: "Nilai kontribusi melebihi batas yang didukung." } };
      }
      totalContribution += contributionNumber;
      items.push({
        wasteTypeId: type.id,
        wasteNameSnapshot: type.name,
        unitSnapshot: type.unit,
        quantity,
        pricePerUnitSnapshot: tariff.pricePerUnit,
        contribution: contributionNumber,
      });
    }

    if (!Number.isSafeInteger(totalContribution)) {
      return { ok: false, error: { code: "CONTRIBUTION_TOO_LARGE", message: "Total kontribusi melebihi batas yang didukung." } };
    }
    const [collection] = await tx
      .insert(collections)
      .values({
        idempotencyKey: input.idempotencyKey,
        customerId: customer.id,
        officerId,
        totalContribution,
        occurredAt,
        createdBy: officerId,
      })
      .returning({ id: collections.id });
    await tx.insert(collectionItems).values(
      items.map((item) => ({ ...item, collectionId: collection.id })),
    );
    await tx.insert(auditLogs).values({
      userId: officerId,
      action: "collection.create",
      entityType: "collection",
      entityId: collection.id,
      afterValue: { customerCode: input.customerCode, totalContribution, occurredAt: occurredAt.toISOString() },
    });
    return {
      ok: true,
      data: { collectionId: collection.id, totalContribution, changed: true },
    };
  });
}
