"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/app/actions/auth";
import { Input, Label } from "@/components/ui";
import { FormMessage, Submit } from "@/components/form";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? undefined;
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-10 space-y-5">
      <input type="hidden" name="next" value={next ?? "/dashboard"} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
      </div>
      <FormMessage state={state} />
      <Submit className="w-full" size="lg">Sign in</Submit>
    </form>
  );
}
