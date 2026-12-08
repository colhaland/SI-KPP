import {
  auditExportBatchSize,
  listAuditExportBatch,
  type AuditCursor,
} from "../../../../modules/audit/queries";
import { toAuditCsvRow } from "../../../../modules/audit/csv";
import { auditFilterSchema } from "../../../../modules/audit/schema";
import { requirePermission } from "../../../../server/rbac/require-permission";

const encoder = new TextEncoder();
const csvHeader = toAuditCsvRow([
  "Pengguna",
  "ID pengguna",
  "Aktivitas",
  "Jenis data",
  "ID data",
  "Waktu",
  "Nilai sebelum",
  "Nilai sesudah",
  "Alasan",
]);

export async function GET(request: Request) {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    const status = access.error.code === "UNAUTHENTICATED" ? 401 : 403;
    return Response.json({ ok: false, error: access.error }, { status });
  }

  const searchParams = new URL(request.url).searchParams;
  const parsed = auditFilterSchema.safeParse({
    query: searchParams.get("query") ?? "",
    from: searchParams.get("from") || undefined,
    to: searchParams.get("to") || undefined,
    page: 1,
  });
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Filter audit tidak valid." } },
      { status: 400 },
    );
  }

  const filters = parsed.data;
  let cursor: AuditCursor | undefined;
  let finished = false;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`\uFEFF${csvHeader}`));
    },
    async pull(controller) {
      if (finished) return;
      const rows = await listAuditExportBatch(filters, cursor);
      if (rows.length === 0) {
        finished = true;
        controller.close();
        return;
      }

      const lines = rows.map((row) =>
        toAuditCsvRow([
          row.displayName ?? "",
          row.accountId ?? row.userId ?? "",
          row.action,
          row.entityType,
          row.entityId,
          row.createdAt.toISOString(),
          row.beforeValue == null ? "" : JSON.stringify(row.beforeValue),
          row.afterValue == null ? "" : JSON.stringify(row.afterValue),
          row.reason,
        ]),
      );
      controller.enqueue(encoder.encode(lines.join("")));

      const lastRow = rows.at(-1);
      if (lastRow) cursor = { id: lastRow.id, createdAt: lastRow.createdAt };
      if (rows.length < auditExportBatchSize) {
        finished = true;
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="audit-logs.csv"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
