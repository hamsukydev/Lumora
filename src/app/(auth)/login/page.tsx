import Link from "next/link";
import { LoginForm } from "./form";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      <h1 className="font-display text-5xl">Welcome back</h1>
      <p className="mt-2 text-muted">Sign in to continue growing.</p>
      <LoginForm next={next} />
      <p className="mt-8 text-center text-sm text-muted">
        New here? <Link href="/register" className="font-semibold text-gold hover:underline">Create an account</Link>
      </p>
    </>
  );
}
