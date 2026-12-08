type CsvValue = string | number | boolean | null | undefined;

export const auditCsvHeader = toAuditCsvRow([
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

export function toCsvCell(value: CsvValue) {
  const text = value == null ? "" : String(value);
  const guarded = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${guarded.replaceAll('"', '""')}"`;
}

export function toAuditCsvRow(values: CsvValue[]) {
  return `${values.map(toCsvCell).join(",")}\r\n`;
}

export function toAuditCsvDataRow(row: {
  displayName: string | null;
  accountId: string | null;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: Date;
  beforeValue: unknown;
  afterValue: unknown;
  reason: string | null;
}) {
  return toAuditCsvRow([
    row.displayName ?? "",
    row.accountId ?? row.userId ?? "",
    row.action,
    row.entityType,
    row.entityId,
    row.createdAt.toISOString(),
    row.beforeValue == null ? "" : JSON.stringify(row.beforeValue),
    row.afterValue == null ? "" : JSON.stringify(row.afterValue),
    row.reason,
  ]);
}
