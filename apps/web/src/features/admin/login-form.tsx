"use client";

import { LockKeyhole } from "lucide-react";
import { useActionState } from "react";

import { Field, fieldA11y, Input } from "@/components/ui/field";

import { loginAction } from "./actions";
import { idleState } from "./form-state";
import { FormAlert, SubmitButton, submitWith } from "./ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, idleState);

  return (
    <form onSubmit={submitWith(action)} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />
      <FormAlert state={state} />
      <Field id="password" label="Mật khẩu quản trị" required>
        <Input
          {...fieldA11y("password")}
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
        />
      </Field>
      <SubmitButton pending={pending} className="w-full">
        <LockKeyhole className="size-4" aria-hidden />
        Đăng nhập
      </SubmitButton>
    </form>
  );
}
