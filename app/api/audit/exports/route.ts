import { createAuditExport, listAuditExports, markAuditExportFailed } from "../../../../modules/audit/queries";
import { auditFilterSchema, auditExportJobSchema } from "../../../../modules/audit/schema";
import { enqueueAuditExport } from "../../../../server/jobs/audit-export-queue";
import { requirePermission } from "../../../../server/rbac/require-permission";

function getErrorStatus(code: string) {
  return code === "UNAUTHENTICATED" ? 401 : 403;
}

export async function GET() {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    return Response.json({ ok: false, error: access.error }, { status: getErrorStatus(access.error.code) });
  }

  const exports = await listAuditExports(access.userId);
  return Response.json({ ok: true, data: exports }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    return Response.json({ ok: false, error: access.error }, { status: getErrorStatus(access.error.code) });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Permintaan ekspor tidak valid." } },
      { status: 400 },
    );
  }

  const parsedFilters = auditFilterSchema.safeParse(body);
  if (!parsedFilters.success) {
    return Response.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsedFilters.error.issues[0]?.message ?? "Filter audit tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const exportRecord = await createAuditExport(access.userId, parsedFilters.data);
  const job = auditExportJobSchema.parse({
    exportId: exportRecord.id,
    filters: parsedFilters.data,
  });

  try {
    await enqueueAuditExport(job);
  } catch (error) {
    await markAuditExportFailed(exportRecord.id);
    console.error("Could not enqueue audit export:", error);
    return Response.json(
      { ok: false, error: { code: "EXPORT_UNAVAILABLE", message: "Ekspor belum dapat dimulai. Coba lagi nanti." } },
      { status: 503 },
    );
  }

  return Response.json({ ok: true, data: exportRecord }, { status: 202, headers: { "Cache-Control": "no-store" } });
}
