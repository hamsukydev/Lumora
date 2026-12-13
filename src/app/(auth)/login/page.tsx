import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-5xl">Welcome back</h1>
      <p className="mt-2 text-muted">Sign in to continue growing.</p>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
      <p className="mt-8 text-center text-sm text-muted">
        New here? <Link href="/register" className="font-semibold text-gold hover:underline">Create an account</Link>
      </p>
    </>
  );
}
