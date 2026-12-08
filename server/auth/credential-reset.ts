import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db/client";
import { users } from "../db/schema";

const CREDENTIAL_RESET_COOKIE = "si_kpp_credential_reset";
const CREDENTIAL_RESET_COOKIE_PATH = "/credential-reset";

export type CredentialType = "pin" | "password";

export type CredentialResetContext = {
  userId: string;
  accountId: string;
  displayName: string;
  credentialType: CredentialType;
  credentialHash: string;
  tokenHash: string;
};

export function hashCredentialResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function setCredentialResetCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(CREDENTIAL_RESET_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: expiresAt,
    path: CREDENTIAL_RESET_COOKIE_PATH,
  });
}

export async function clearCredentialResetCookie() {
  const cookieStore = await cookies();
  cookieStore.set(CREDENTIAL_RESET_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: CREDENTIAL_RESET_COOKIE_PATH,
  });
}

export async function getCredentialResetContext(): Promise<CredentialResetContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CREDENTIAL_RESET_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashCredentialResetToken(token);
  const [user] = await db
    .select({
      id: users.id,
      accountId: users.accountId,
      displayName: users.displayName,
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
    .limit(1);

  if (!user || Boolean(user.pinHash) === Boolean(user.passwordHash)) return null;

  const credentialType = user.pinHash ? "pin" : "password";
  const credentialHash = user.pinHash ?? user.passwordHash;
  if (!credentialHash) return null;

  return {
    userId: user.id,
    accountId: user.accountId,
    displayName: user.displayName,
    credentialType,
    credentialHash,
    tokenHash,
  };
}
