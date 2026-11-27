"use client";

import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import {
  contactSchema,
  contactTopics,
  toFieldErrors,
  type ContactInput,
  type CreateContactResponse,
  type FieldErrors,
} from "@nha-hang-668/shared";

import { Button } from "@/components/ui/button";
import { Field, fieldA11y, Input, Textarea } from "@/components/ui/field";
import { apiPost } from "@/lib/api/client";
import { formDataToObject } from "@/lib/form";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm({
  defaultTopic = "feedback",
}: {
  defaultTopic?: ContactInput["topic"];
}) {
  const uid = useId();
  const id = (name: keyof ContactInput) => `${uid}-${name}`;
  const [errors, setErrors] = useState<FieldErrors<ContactInput>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const clear = (field: keyof ContactInput) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = contactSchema.safeParse(formDataToObject(form));
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error);
      setErrors(fieldErrors);
      const first = Object.keys(fieldErrors)[0] as keyof ContactInput | undefined;
      if (first) document.getElementById(id(first))?.focus();
      return;
    }

    setStatus("submitting");
    const result = await apiPost<CreateContactResponse>("/contacts", parsed.data);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors as FieldErrors<ContactInput>);
      setMessage(result.message);
      setStatus("error");
      return;
    }
    form.reset();
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-card border border-border bg-surface px-6 py-16 text-center"
      >
        <CircleCheck className="size-14 text-primary" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-6 font-display text-3xl">Cảm ơn bạn đã liên hệ!</h3>
        <p className="mt-3 max-w-md text-muted">
          Chúng tôi sẽ phản hồi trong vòng 24 giờ làm việc.
        </p>
        <Button variant="outline" className="mt-8" onClick={() => setStatus("idle")}>
          Gửi tin nhắn khác
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="grid grid-cols-1 gap-5 rounded-card border border-border bg-surface p-6 sm:grid-cols-2 sm:p-10"
    >
      <fieldset
        className="flex min-w-0 flex-col gap-3 sm:col-span-2"
        aria-describedby={errors.topic ? `${id("topic")}-error` : undefined}
      >
        <legend className="mb-3 text-sm font-medium text-body">
          Bạn cần liên hệ về
          <span className="ml-0.5 text-accent" aria-hidden>
            *
          </span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(contactTopics).map(([value, label]) => (
            <label
              key={value}
              className="inline-flex h-11 cursor-pointer items-center rounded-full border border-border-strong px-5 text-sm font-medium text-body transition-colors hover:border-primary hover:text-primary has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="topic"
                value={value}
                defaultChecked={value === defaultTopic}
                onChange={() => clear("topic")}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
        {errors.topic ? (
          <p id={`${id("topic")}-error`} role="alert" className="text-sm text-danger">
            {errors.topic}
          </p>
        ) : null}
      </fieldset>
      <Field id={id("name")} label="Họ và tên" required error={errors.name}>
        <Input
          {...fieldA11y(id("name"), errors.name)}
          name="name"
          autoComplete="name"
          onChange={() => clear("name")}
        />
      </Field>
      <Field id={id("phone")} label="Số điện thoại" required error={errors.phone}>
        <Input
          {...fieldA11y(id("phone"), errors.phone)}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          onChange={() => clear("phone")}
        />
      </Field>
      <Field id={id("email")} label="Email" error={errors.email} className="sm:col-span-2">
        <Input
          {...fieldA11y(id("email"), errors.email)}
          name="email"
          type="email"
          autoComplete="email"
          onChange={() => clear("email")}
        />
      </Field>
      <Field
        id={id("message")}
        label="Nội dung"
        required
        error={errors.message}
        className="sm:col-span-2"
      >
        <Textarea
          {...fieldA11y(id("message"), errors.message)}
          name="message"
          rows={5}
          onChange={() => clear("message")}
        />
      </Field>

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger sm:col-span-2"
        >
          {message}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <Button
          type="submit"
          size="lg"
          disabled={status === "submitting"}
          aria-busy={status === "submitting"}
        >
          {status === "submitting" ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          ) : (
            <Send className="size-5" aria-hidden />
          )}
          {status === "submitting" ? "Đang gửi…" : "Gửi liên hệ"}
        </Button>
      </div>
    </form>
  );
}
