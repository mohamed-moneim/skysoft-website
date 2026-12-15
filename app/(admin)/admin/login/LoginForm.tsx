"use client";

import { loginAction, type FormState } from "@/app/(admin)/admin/actions";
import { Alert, Field, SubmitButton, inputCls, useFormAction } from "@/components/admin/ui";

export default function LoginForm() {
  const { state, onSubmit, pending } = useFormAction<FormState>(loginAction);
  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <Alert state={state} />
      <Field label="Email"><input name="email" type="email" required autoComplete="username" className={inputCls} /></Field>
      <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></Field>
      <SubmitButton pending={pending} className="w-full py-3">Sign in</SubmitButton>
    </form>
  );
}
