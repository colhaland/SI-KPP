"use server";

import { signInSchema, type SignInInput } from "./schema";
import { signIn, type AuthResult } from "./service";
import { revokeCurrentSession } from "../../server/auth/session";
import { redirect } from "next/navigation";

export async function signInAction(input: SignInInput): Promise<AuthResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Data masuk tidak valid.",
      },
    };
  }

  return signIn(parsed.data);
}

export async function signOutAction(): Promise<void> {
  await revokeCurrentSession();
  redirect("/sign-in");
}
