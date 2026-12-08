import { appendFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { PgBoss } from "pg-boss";
import {
  auditExportBatchSize,
  listAuditExportBatch,
  markAuditExportCompleted,
  markAuditExportFailed,
  markAuditExportProcessing,
} from "../modules/audit/queries";
import { auditExportJobSchema } from "../modules/audit/schema";
import { auditCsvHeader, toAuditCsvDataRow } from "../modules/audit/csv";
import { auditExportQueueName } from "../server/jobs/audit-export-queue";
import { getAuditExportFilePath } from "../server/storage/file-path";
import { closeDatabaseConnection } from "../server/db/client";

async function processAuditExport(rawJob: unknown) {
  const parsed = auditExportJobSchema.safeParse(rawJob);
  if (!parsed.success) {
    throw new Error("Audit export job payload tidak valid.");
  }

  const { exportId, filters } = parsed.data;
  const fileKey = `${exportId}.csv`;
  const filePath = getAuditExportFilePath(fileKey);

  await markAuditExportProcessing(exportId);
  try {
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, `\uFEFF${auditCsvHeader}`, "utf8");

    let cursor: { id: string; createdAt: Date } | undefined;
    while (true) {
      const rows = await listAuditExportBatch(filters, cursor);
      if (rows.length === 0) break;

      await appendFile(filePath, rows.map(toAuditCsvDataRow).join(""), "utf8");
      const lastRow = rows.at(-1);
      if (!lastRow || rows.length < auditExportBatchSize) break;
      cursor = { id: lastRow.id, createdAt: lastRow.createdAt };
    }

    await markAuditExportCompleted(exportId, fileKey);
  } catch (error) {
    await rm(filePath, { force: true });
    await markAuditExportFailed(exportId);
    throw error;
  }
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }

  const boss = new PgBoss(connectionString);
  boss.on("error", (error) => console.error("pg-boss error:", error));
  await boss.start();
  await boss.createQueue(auditExportQueueName);
  await boss.work(auditExportQueueName, async (jobs) => {
    for (const job of jobs) {
      await processAuditExport(job.data);
    }
  });

  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    try {
      await boss.stop();
    } finally {
      await closeDatabaseConnection();
    }
  };
  const handleSignal = (signal: string) => {
    void shutdown().catch((error: unknown) => {
      console.error(`Worker shutdown after ${signal} failed:`, error);
      process.exitCode = 1;
    });
  };
  process.once("SIGINT", () => handleSignal("SIGINT"));
  process.once("SIGTERM", () => handleSignal("SIGTERM"));
}

main().catch((error: unknown) => {
  console.error("Worker failed to start:", error);
  process.exitCode = 1;
});
