import { and, asc, desc, eq, lte } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import { auditLogs, settings } from "../../server/db/schema";
import type { SettingVersionInput } from "./schema";

export type ConfigurationError = {
  code: "VERSION_EXISTS";
  message: string;
};

export type CreateSettingVersionResult =
  | { ok: true; data: { id: number } }
  | { ok: false; error: ConfigurationError };

export async function listSettingVersions(now = new Date()) {
  const rows = await db
    .select({
      id: settings.id,
      key: settings.key,
      value: settings.value,
      effectiveFrom: settings.effectiveFrom,
      createdAt: settings.createdAt,
    })
    .from(settings)
    .orderBy(asc(settings.key), desc(settings.effectiveFrom));

  const keys = new Set(rows.map((row) => row.key));
  return [...keys].map((key) => {
    const versions = rows.filter((row) => row.key === key);
    const active = versions.find((version) => version.effectiveFrom <= now) ?? null;
    return {
      key,
      active,
      versions,
      upcoming: versions.filter((version) => version.effectiveFrom > now),
    };
  });
}

function parseJakartaTime(value: string) {
  const date = new Date(`${value}:00+07:00`);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Waktu efektif tidak valid.");
  }
  const formatted = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  if (formatted.replace(" ", "T") !== value) {
    throw new Error("Waktu efektif tidak valid.");
  }
  return date;
}

export async function createSettingVersion(
  input: SettingVersionInput,
  userId: string,
): Promise<CreateSettingVersionResult> {
  const effectiveFrom = parseJakartaTime(input.effectiveFrom);
  const value = JSON.parse(input.value) as unknown;

  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.key}))`);

    const [existingVersion] = await tx
      .select({ id: settings.id })
      .from(settings)
      .where(and(eq(settings.key, input.key), eq(settings.effectiveFrom, effectiveFrom)))
      .limit(1);

    if (existingVersion) {
      return {
        ok: false,
        error: {
          code: "VERSION_EXISTS",
          message: "Versi dengan waktu efektif tersebut sudah ada.",
        },
      };
    }

    const [previousVersion] = await tx
      .select({ value: settings.value, effectiveFrom: settings.effectiveFrom })
      .from(settings)
      .where(and(eq(settings.key, input.key), lte(settings.effectiveFrom, effectiveFrom)))
      .orderBy(desc(settings.effectiveFrom))
      .limit(1);

    const [createdVersion] = await tx
      .insert(settings)
      .values({
        key: input.key,
        value,
        effectiveFrom,
        createdBy: userId,
      })
      .returning({ id: settings.id });

    await tx.insert(auditLogs).values({
      userId,
      action: "configuration.create_version",
      entityType: "setting",
      entityId: String(createdVersion.id),
      beforeValue: previousVersion
        ? { value: previousVersion.value, effectiveFrom: previousVersion.effectiveFrom.toISOString() }
        : null,
      afterValue: { key: input.key, value, effectiveFrom: effectiveFrom.toISOString() },
      reason: input.reason || null,
    });

    return { ok: true, data: { id: createdVersion.id } };
  });
}
