import { randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../../server/db/client";
import { hashCredentialResetToken } from "../../server/auth/credential-reset";
import { auditLogs, sessions, users } from "../../server/db/schema";
import type { CredentialType } from "../../server/auth/credential-reset";

const CREDENTIAL_RESET_LIFETIME_MS = 15 * 60 * 1000;

export type CredentialResetStartResult =
  | { ok: true; data: { token: string; expiresAt: Date } }
  | { ok: false; error: { code: string; message: string } };

export async function startCredentialReset(
  input: { userId: string; reason: string },
  actorId: string,
): Promise<CredentialResetStartResult> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashCredentialResetToken(token);
  const expiresAt = new Date(Date.now() + CREDENTIAL_RESET_LIFETIME_MS);

  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        pinHash: users.pinHash,
      })
      .from(users)
      .where(eq(users.id, input.userId))
      .for("update")
      .limit(1);

    if (!user) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Akun tidak ditemukan." },
      };
    }
    if (user.id === actorId) {
      return {
        ok: false,
        error: {
          code: "SELF_RESET",
          message: "Reset kredensial harus dimulai oleh admin lain yang berwenang.",
        },
      };
    }
    if (Boolean(user.pinHash) === Boolean(user.passwordHash)) {
      return {
        ok: false,
        error: {
          code: "CREDENTIALS_UNAVAILABLE",
          message: "Akun tidak memiliki tepat satu jenis kredensial yang dapat direset.",
        },
      };
    }

    const credentialType: CredentialType = user.pinHash ? "pin" : "password";
    await tx
      .update(users)
      .set({
        credentialResetTokenHash: tokenHash,
        credentialResetExpiresAt: expiresAt,
      })
      .where(eq(users.id, user.id));
    await tx
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)));
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "user.credential_reset_started",
      entityType: "user",
      entityId: user.id,
      beforeValue: { credentialResetPending: false },
      afterValue: { credentialResetPending: true, credentialType, identityVerifiedInPerson: true },
      reason: input.reason || null,
    });

    return { ok: true, data: { token, expiresAt } };
  });
}
