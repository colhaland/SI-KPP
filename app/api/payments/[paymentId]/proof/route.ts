import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { getCurrentSession } from "../../../../../server/auth/session";
import { getPaymentProofRecord } from "../../../../../modules/payment/queries";
import { requireAnyPermission } from "../../../../../server/rbac/require-permission";
import { getPaymentProofFilePath } from "../../../../../server/storage/file-path";
import { z } from "zod";

type PaymentProofContext = { params: Promise<{ paymentId: string }> };

export async function GET(_request: Request, context: PaymentProofContext) {
  const access = await requireAnyPermission("finance.view", "finance.verify");
  const { paymentId } = await context.params;
  if (!z.string().uuid().safeParse(paymentId).success) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Bukti pembayaran tidak ditemukan." } },
      { status: 404 },
    );
  }

  if (!access.ok && access.error.code === "UNAUTHENTICATED") {
    return Response.json({ ok: false, error: access.error }, { status: 401 });
  }
  const session = access.ok ? null : await getCurrentSession();
  if (!access.ok && !session) {
    return Response.json(
      { ok: false, error: { code: "UNAUTHENTICATED", message: "Sesi masuk tidak ditemukan atau telah berakhir." } },
      { status: 401 },
    );
  }
  const proof = await getPaymentProofRecord(paymentId, session?.user.id);
  if (!proof?.fileKey || !proof.mimeType) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Bukti pembayaran tidak ditemukan." } },
      { status: 404 },
    );
  }

  try {
    const filePath = getPaymentProofFilePath(proof.fileKey);
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) {
      return Response.json(
        { ok: false, error: { code: "NOT_FOUND", message: "Bukti pembayaran tidak ditemukan." } },
        { status: 404 },
      );
    }

    const fileStream = createReadStream(filePath);
    const iterator = fileStream[Symbol.asyncIterator]();
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const chunk = await iterator.next();
        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
      cancel() {
        fileStream.destroy();
      },
    });
    const extension = proof.fileKey.split(".").at(-1);
    return new Response(body, {
      headers: {
        "Content-Type": proof.mimeType,
        "Content-Disposition": `attachment; filename="bukti-transfer.${extension}"`,
        "Content-Length": String(fileInfo.size),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return Response.json(
        { ok: false, error: { code: "NOT_FOUND", message: "Bukti pembayaran tidak ditemukan." } },
        { status: 404 },
      );
    }
    console.error("Could not read payment proof:", error);
    return Response.json(
      { ok: false, error: { code: "PROOF_READ_FAILED", message: "Bukti pembayaran belum dapat dibaca." } },
      { status: 500 },
    );
  }
}
