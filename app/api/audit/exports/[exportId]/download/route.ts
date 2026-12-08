import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { getAuditExport } from "../../../../../../modules/audit/queries";
import { requirePermission } from "../../../../../../server/rbac/require-permission";
import { getAuditExportFilePath } from "../../../../../../server/storage/file-path";
import { z } from "zod";

type ExportDownloadContext = { params: Promise<{ exportId: string }> };

export async function GET(_request: Request, context: ExportDownloadContext) {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    const status = access.error.code === "UNAUTHENTICATED" ? 401 : 403;
    return Response.json({ ok: false, error: access.error }, { status });
  }

  const { exportId } = await context.params;
  if (!z.string().uuid().safeParse(exportId).success) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "File ekspor belum tersedia." } },
      { status: 404 },
    );
  }
  const exportRecord = await getAuditExport(exportId, access.userId);
  if (!exportRecord || exportRecord.status !== "completed" || !exportRecord.fileKey) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "File ekspor belum tersedia." } },
      { status: 404 },
    );
  }

  try {
    const filePath = getAuditExportFilePath(exportRecord.fileKey);
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) {
      return Response.json(
        { ok: false, error: { code: "NOT_FOUND", message: "File ekspor tidak ditemukan." } },
        { status: 404 },
      );
    }

    const fileStream = createReadStream(filePath);
    const iterator = fileStream[Symbol.asyncIterator]();
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const chunk = await iterator.next();
        if (chunk.done) {
          controller.close();
        } else {
          controller.enqueue(chunk.value);
        }
      },
      cancel() {
        fileStream.destroy();
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="audit-logs.csv"',
        "Content-Length": String(fileInfo.size),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return Response.json(
        { ok: false, error: { code: "NOT_FOUND", message: "File ekspor tidak ditemukan." } },
        { status: 404 },
      );
    }
    console.error("Could not read audit export:", error);
    return Response.json(
      { ok: false, error: { code: "EXPORT_READ_FAILED", message: "File ekspor belum dapat dibaca." } },
      { status: 500 },
    );
  }
}
