import { describe, expect, it } from "vitest";
import { toAuditCsvRow, toCsvCell } from "./csv";

describe("audit CSV formatting", () => {
  it("quotes and escapes CSV values", () => {
    expect(toCsvCell('Petugas "A"')).toBe('"Petugas ""A"""');
  });

  it("neutralizes spreadsheet formulas", () => {
    expect(toCsvCell("=HYPERLINK(url)")).toBe("\"'=HYPERLINK(url)\"");
    expect(toCsvCell("  =SUM(A1:A2)")).toBe("\"'  =SUM(A1:A2)\"");
    expect(toAuditCsvRow(["aksi", "alasan, tambahan"])).toBe('"aksi","alasan, tambahan"\r\n');
  });
});
