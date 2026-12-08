import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "../../server/db/client";
import { auditLogs, sessions, users } from "../../server/db/schema";
import type { CredentialType } from "../../server/auth/credential-reset";

export type CredentialResetCompleteResult =
  | { ok: true }
  | { ok: false; error: { code: "RESET_EXPIRED" | "CREDENTIAL_CHANGED"; message: string } };

export async function completeCredentialReset(
  tokenHash: string,
  credentialType: CredentialType,
  credentialHash: string,
): Promise<CredentialResetCompleteResult> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        pinHash: users.pinHash,
      })
      .from(users)
      .where(
        and(
          eq(users.credentialResetTokenHash, tokenHash),
          gt(users.credentialResetExpiresAt, new Date()),
        ),
      )
      .for("update")
      .limit(1);

    if (!user) {
      return {
        ok: false,
        error: {
          code: "RESET_EXPIRED",
          message: "Sesi reset tidak valid atau telah kedaluwarsa. Minta admin memulai ulang.",
        },
      };
    }

    const currentCredentialType = user.pinHash
      ? "pin"
      : user.passwordHash
        ? "password"
        : null;
    if (currentCredentialType !== credentialType) {
      return {
        ok: false,
        error: {
          code: "CREDENTIAL_CHANGED",
          message: "Jenis kredensial akun telah berubah. Minta admin memulai ulang.",
        },
      };
    }

    await tx
      .update(users)
      .set({
        pinHash: credentialType === "pin" ? credentialHash : null,
        passwordHash: credentialType === "password" ? credentialHash : null,
        credentialResetTokenHash: null,
        credentialResetExpiresAt: null,
      })
      .where(eq(users.id, user.id));
    await tx
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)));
    await tx.insert(auditLogs).values({
      userId: user.id,
      action: "user.credential_reset_completed",
      entityType: "user",
      entityId: user.id,
      beforeValue: { credentialResetPending: true },
      afterValue: { credentialResetPending: false, credentialType },
    });

    return { ok: true };
  });
}
