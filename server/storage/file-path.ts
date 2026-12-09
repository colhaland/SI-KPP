import { isAbsolute, relative, resolve, sep } from "node:path";

export function getFileStorageRoot() {
  const configuredRoot = process.env.FILE_STORAGE_ROOT;
  if (!configuredRoot) {
    throw new Error("FILE_STORAGE_ROOT belum dikonfigurasi.");
  }

  const root = resolve(configuredRoot);
  const publicRoot = resolve(process.cwd(), "public");
  const relativeToPublic = relative(publicRoot, root);
  if (
    relativeToPublic === "" ||
    (relativeToPublic !== ".." &&
      !relativeToPublic.startsWith(`..${sep}`) &&
      !isAbsolute(relativeToPublic))
  ) {
    throw new Error("Penyimpanan file tidak boleh berada di folder publik.");
  }

  return root;
}

export function getAuditExportFilePath(fileKey: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.csv$/i.test(fileKey)) {
    throw new Error("Kunci ekspor audit tidak valid.");
  }

  return resolve(getFileStorageRoot(), "audit-exports", fileKey);
}

export function getPaymentProofFilePath(fileKey: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|pdf)$/i.test(fileKey)) {
    throw new Error("Kunci bukti pembayaran tidak valid.");
  }

  return resolve(getFileStorageRoot(), "payment-proofs", fileKey);
}
