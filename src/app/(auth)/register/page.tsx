"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import { Input, Label } from "@/components/ui";
import { FormMessage, Submit } from "@/components/form";

export default function RegisterPage() {
  const [state, action] = useActionState(register, undefined);
  return (
    <>
      <h1 className="font-display text-5xl">Create account</h1>
      <p className="mt-2 text-muted">It's free. Fund only when you order.</p>
      <form action={action} className="mt-10 space-y-5">
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" placeholder="Amina Bello" required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" required minLength={8} />
        </div>
        <FormMessage state={state} />
        <Submit className="w-full" size="lg">Create account</Submit>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-semibold text-gold hover:underline">Sign in</Link>
      </p>
    </>
  );
}
