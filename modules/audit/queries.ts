import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  or,
  type SQL,
} from "drizzle-orm";
import { db } from "../../server/db/client";
import { auditExports, auditLogs, users } from "../../server/db/schema";
import type { AuditFilters } from "./schema";

const PAGE_SIZE = 50;
const EXPORT_BATCH_SIZE = 500;

export type AuditCursor = {
  id: string;
  createdAt: Date;
};

function getConditions(filters: AuditFilters, cursor?: AuditCursor): SQL[] {
  const conditions: SQL[] = [];

  if (filters.query) {
    const pattern = `%${filters.query}%`;
    conditions.push(
      or(
        ilike(auditLogs.action, pattern),
        ilike(auditLogs.entityType, pattern),
        ilike(auditLogs.entityId, pattern),
        ilike(auditLogs.reason, pattern),
        ilike(users.displayName, pattern),
        ilike(users.accountId, pattern),
      )!,
    );
  }

  if (filters.from) {
    conditions.push(gte(auditLogs.createdAt, new Date(`${filters.from}T00:00:00+07:00`)));
  }

  if (filters.to) {
    const endExclusive = new Date(`${filters.to}T00:00:00+07:00`);
    endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
    conditions.push(lt(auditLogs.createdAt, endExclusive));
  }

  if (cursor) {
    conditions.push(
      or(
        lt(auditLogs.createdAt, cursor.createdAt),
        and(eq(auditLogs.createdAt, cursor.createdAt), lt(auditLogs.id, cursor.id)),
      )!,
    );
  }

  return conditions;
}

const auditSelection = {
  id: auditLogs.id,
  userId: auditLogs.userId,
  displayName: users.displayName,
  accountId: users.accountId,
  action: auditLogs.action,
  entityType: auditLogs.entityType,
  entityId: auditLogs.entityId,
  beforeValue: auditLogs.beforeValue,
  afterValue: auditLogs.afterValue,
  reason: auditLogs.reason,
  createdAt: auditLogs.createdAt,
};

export async function listAuditEntries(filters: AuditFilters) {
  const where = and(...getConditions(filters));
  const offset = (filters.page - 1) * PAGE_SIZE;
  const [rows, [total]] = await Promise.all([
    db
      .select(auditSelection)
      .from(auditLogs)
      .leftJoin(users, eq(users.id, auditLogs.userId))
      .where(where)
      .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
      .limit(PAGE_SIZE)
      .offset(offset),
    db
      .select({ value: count() })
      .from(auditLogs)
      .leftJoin(users, eq(users.id, auditLogs.userId))
      .where(where),
  ]);

  return {
    rows,
    total: total.value,
    page: filters.page,
    pageSize: PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total.value / PAGE_SIZE)),
  };
}

export async function listAuditExportBatch(filters: AuditFilters, cursor?: AuditCursor) {
  return db
    .select(auditSelection)
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.userId))
    .where(and(...getConditions(filters, cursor)))
    .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(EXPORT_BATCH_SIZE);
}

export const auditExportBatchSize = EXPORT_BATCH_SIZE;

export async function createAuditExport(userId: string, filters: AuditFilters) {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(auditExports)
      .values({ createdBy: userId, filters })
      .returning({
        id: auditExports.id,
        status: auditExports.status,
        createdAt: auditExports.createdAt,
      });

    await tx.insert(auditLogs).values({
      userId,
      action: "audit.export_requested",
      entityType: "audit_export",
      entityId: created.id,
      afterValue: { filters },
    });
    return created;
  });
}

export async function listAuditExports(userId: string) {
  return db
    .select({
      id: auditExports.id,
      status: auditExports.status,
      createdAt: auditExports.createdAt,
      completedAt: auditExports.completedAt,
    })
    .from(auditExports)
    .where(eq(auditExports.createdBy, userId))
    .orderBy(desc(auditExports.createdAt))
    .limit(10);
}

export async function getAuditExport(exportId: string, userId: string) {
  const [exportRecord] = await db
    .select({
      id: auditExports.id,
      status: auditExports.status,
      fileKey: auditExports.fileKey,
      errorCode: auditExports.errorCode,
      createdAt: auditExports.createdAt,
      completedAt: auditExports.completedAt,
    })
    .from(auditExports)
    .where(and(eq(auditExports.id, exportId), eq(auditExports.createdBy, userId)))
    .limit(1);
  return exportRecord ?? null;
}

export async function markAuditExportProcessing(exportId: string) {
  await db
    .update(auditExports)
    .set({ status: "processing", errorCode: null })
    .where(eq(auditExports.id, exportId));
}

export async function markAuditExportCompleted(exportId: string, fileKey: string) {
  await db
    .update(auditExports)
    .set({ status: "completed", fileKey, errorCode: null, completedAt: new Date() })
    .where(eq(auditExports.id, exportId));
}

export async function markAuditExportFailed(exportId: string) {
  await db
    .update(auditExports)
    .set({ status: "failed", errorCode: "EXPORT_FAILED" })
    .where(eq(auditExports.id, exportId));
}
