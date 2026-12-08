type CsvValue = string | number | boolean | null | undefined;

export function toCsvCell(value: CsvValue) {
  const text = value == null ? "" : String(value);
  const guarded = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${guarded.replaceAll('"', '""')}"`;
}

export function toAuditCsvRow(values: CsvValue[]) {
  return `${values.map(toCsvCell).join(",")}\r\n`;
}
