"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuditExportStatus, AuditFilters } from "./schema";

type AuditExport = {
  id: string;
  status: AuditExportStatus;
  createdAt: string;
  completedAt: string | null;
};

type ApiResponse<T> = {
  ok: boolean;
  data?: T;
  error?: { message?: string };
};

const activeStatuses = new Set(["queued", "processing"]);
const statusLabels: Record<AuditExport["status"], string> = {
  queued: "Menunggu antrean",
  processing: "Sedang dibuat",
  completed: "Siap diunduh",
  failed: "Gagal dibuat",
};

export function AuditExportControl({
  filters,
  initialExports,
}: {
  filters: AuditFilters;
  initialExports: AuditExport[];
}) {
  const [exports, setExports] = useState(initialExports);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const refreshExports = useCallback(async () => {
    const response = await fetch("/api/audit/exports", { cache: "no-store" });
    const result = (await response.json()) as ApiResponse<AuditExport[]>;
    if (!response.ok || !result.ok || !result.data) {
      throw new Error(result.error?.message ?? "Status ekspor tidak dapat dimuat.");
    }
    setExports(result.data);
  }, []);

  const hasActiveExports = exports.some((item) => activeStatuses.has(item.status));
  useEffect(() => {
    if (!hasActiveExports) return;
    const interval = window.setInterval(() => {
      void refreshExports().catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : "Status ekspor tidak dapat dimuat.");
      });
    }, 2500);
    return () => window.clearInterval(interval);
  }, [hasActiveExports, refreshExports]);

  async function createExport() {
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/audit/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters),
      });
      const result = (await response.json()) as ApiResponse<AuditExport>;
      if (!response.ok || !result.ok || !result.data) {
        setMessage(result.error?.message ?? "Ekspor belum dapat dimulai.");
        return;
      }
      const createdExport = result.data;
      setExports((existing) => [createdExport, ...existing.filter((item) => item.id !== createdExport.id)].slice(0, 10));
      setMessage("Ekspor ditambahkan ke antrean.");
    } catch {
      setMessage("Koneksi terputus. Muat ulang halaman untuk memastikan status ekspor.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="audit-export-panel" aria-label="Ekspor audit">
      <button className="primary-action" type="button" disabled={submitting} onClick={createExport}>
        {submitting ? "Mengirim..." : "Buat ekspor CSV"}
      </button>
      {message ? <p className="audit-export-message" role="status">{message}</p> : null}
      {exports.length === 0 ? (
        <p className="audit-muted">Belum ada ekspor yang dibuat.</p>
      ) : null}
      {exports.length > 0 ? (
        <ul className="audit-export-list">
          {exports.map((item) => (
            <li key={item.id}>
              <span>{statusLabels[item.status]}</span>
              <time dateTime={item.createdAt}>
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Jakarta",
                }).format(new Date(item.createdAt))}
              </time>
              {item.status === "completed" ? (
                <a className="text-link" href={`/api/audit/exports/${item.id}/download`}>Unduh CSV</a>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
