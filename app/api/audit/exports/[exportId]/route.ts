import { getAuditExport } from "../../../../../modules/audit/queries";
import { requirePermission } from "../../../../../server/rbac/require-permission";
import { z } from "zod";

type ExportRouteContext = { params: Promise<{ exportId: string }> };

export async function GET(_request: Request, context: ExportRouteContext) {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    const status = access.error.code === "UNAUTHENTICATED" ? 401 : 403;
    return Response.json({ ok: false, error: access.error }, { status });
  }

  const { exportId } = await context.params;
  if (!z.string().uuid().safeParse(exportId).success) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Ekspor tidak ditemukan." } },
      { status: 404 },
    );
  }
  const exportRecord = await getAuditExport(exportId, access.userId);
  if (!exportRecord) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Ekspor tidak ditemukan." } },
      { status: 404 },
    );
  }

  return Response.json(
    {
      ok: true,
      data: {
        id: exportRecord.id,
        status: exportRecord.status,
        createdAt: exportRecord.createdAt,
        completedAt: exportRecord.completedAt,
        errorCode: exportRecord.errorCode,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
