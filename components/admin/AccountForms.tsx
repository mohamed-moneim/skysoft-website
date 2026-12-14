"use client";

import { changePasswordAction, createAdminAction, type FormState } from "@/app/(admin)/admin/actions";
import { Alert, Field, SubmitButton, inputCls, useFormAction } from "./ui";

export function ChangePasswordForm() {
  const { state, onSubmit, pending } = useFormAction<FormState>(changePasswordAction);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Alert state={state} />
      <Field label="Current password"><input type="password" name="current" required className={inputCls} autoComplete="current-password" /></Field>
      <Field label="New password" hint="min 8 characters"><input type="password" name="next" required minLength={8} className={inputCls} autoComplete="new-password" /></Field>
      <SubmitButton pending={pending}>Update password</SubmitButton>
    </form>
  );
}

export function NewAdminForm() {
  const { state, onSubmit, pending } = useFormAction<FormState>(createAdminAction);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Alert state={state} />
      <Field label="Name"><input name="name" required className={inputCls} /></Field>
      <Field label="Email"><input type="email" name="email" required className={inputCls} /></Field>
      <Field label="Password" hint="min 8 characters"><input type="password" name="password" required minLength={8} className={inputCls} autoComplete="new-password" /></Field>
      <Field label="Role">
        <select name="role" defaultValue="editor" className={inputCls}>
          <option value="editor">Editor — blog articles and media only</option>
          <option value="admin">Admin — full access</option>
        </select>
      </Field>
      <SubmitButton pending={pending}>Add user</SubmitButton>
    </form>
  );
}
