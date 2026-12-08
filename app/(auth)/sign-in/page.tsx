import { SignInForm } from "../../../modules/auth/sign-in-form";

export default function SignInPage() {
  return (
    <main className="sign-in-shell">
      <section className="sign-in-card" aria-labelledby="sign-in-title">
        <p className="public-label">SI-KPP</p>
        <h1 id="sign-in-title">Masuk</h1>
        <SignInForm />
      </section>
    </main>
  );
}
