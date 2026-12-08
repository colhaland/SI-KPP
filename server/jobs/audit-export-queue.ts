import { PgBoss } from "pg-boss";
import type { AuditExportJob } from "../../modules/audit/schema";

export const auditExportQueueName = "audit-export";

let bossPromise: Promise<PgBoss> | undefined;

async function getBoss() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }

  bossPromise ??= (async () => {
    const boss = new PgBoss(connectionString);
    boss.on("error", (error) => console.error("pg-boss error:", error));
    await boss.start();
    await boss.createQueue(auditExportQueueName);
    return boss;
  })();

  return bossPromise;
}

export async function enqueueAuditExport(job: AuditExportJob) {
  const boss = await getBoss();
  const jobId = await boss.send(auditExportQueueName, job, {
    id: job.exportId,
    retryLimit: 2,
    retryDelay: 5,
  });
  if (!jobId) {
    throw new Error("Audit export job was not queued.");
  }
}
