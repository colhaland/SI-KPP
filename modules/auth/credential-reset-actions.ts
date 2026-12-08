"use server";

import * as argon2 from "argon2";
import { redirect } from "next/navigation";
import {
  clearCredentialResetCookie,
  getCredentialResetContext,
} from "../../server/auth/credential-reset";
import { completeCredentialReset } from "./credential-reset-service";
import { resetPasswordSchema, resetPinSchema } from "./credential-reset-schema";

export type CredentialResetActionResult =
  | { ok: true }
  | { ok: false; error: { code: string; message: string } };

export async function completeCredentialResetAction(
  _previousState: CredentialResetActionResult,
  formData: FormData,
): Promise<CredentialResetActionResult> {
  const context = await getCredentialResetContext();
  if (!context) {
    await clearCredentialResetCookie();
    return {
      ok: false,
      error: {
        code: "RESET_EXPIRED",
        message: "Sesi reset tidak valid atau telah kedaluwarsa. Minta admin memulai ulang.",
      },
    };
  }

  const schema = context.credentialType === "pin" ? resetPinSchema : resetPasswordSchema;
  const parsed = schema.safeParse({
    credential: formData.get("credential"),
    confirmation: formData.get("confirmation"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Kredensial baru tidak valid.",
      },
    };
  }

  if (await argon2.verify(context.credentialHash, parsed.data.credential)) {
    return {
      ok: false,
      error: {
        code: "CREDENTIAL_UNCHANGED",
        message: "Kredensial baru harus berbeda dari kredensial sebelumnya.",
      },
    };
  }

  const credentialHash = await argon2.hash(parsed.data.credential, {
    type: argon2.argon2id,
  });
  const result = await completeCredentialReset(
    context.tokenHash,
    context.credentialType,
    credentialHash,
  );
  await clearCredentialResetCookie();
  if (!result.ok) return result;

  redirect("/sign-in");
}
