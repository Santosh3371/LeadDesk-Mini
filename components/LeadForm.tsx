"use client";

import { useState, type FormEvent } from "react";
import FormField, { fieldClassName } from "@/components/FormField";
import {
  hasErrors,
  validateLeadForm,
  type LeadFormErrors,
  type LeadFormValues,
} from "@/lib/validation";

const initialValues: LeadFormValues = { name: "", email: "", budget: "", message: "" };

type SubmitState = "idle" | "submitting" | "error";

export default function LeadForm() {
  const [values, setValues] = useState<LeadFormValues>(initialValues);
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(field: keyof LeadFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateLeadForm(values);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setSubmitState("submitting");
    setFormError(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
          setSubmitState("idle");
          return;
        }
        setFormError(data?.error ?? "Something went wrong. Please try again.");
        setSubmitState("error");
        return;
      }

      setValues(initialValues);
      setSubmitState("idle");
      setSubmitted(true);
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setSubmitState("error");
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="animate-fade-in-up rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-8 text-center backdrop-blur-sm"
      >
        <p className="text-lg font-semibold text-emerald-800">Thanks — we&apos;ve got your details.</p>
        <p className="mt-1 text-sm text-emerald-700">Our team will reach out shortly.</p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 text-sm font-medium text-emerald-800 underline underline-offset-2 hover:text-emerald-900"
        >
          Submit another lead
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField label="Name" htmlFor="name" error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={fieldClassName(Boolean(errors.name))}
          placeholder="Jane Doe"
        />
      </FormField>

      <FormField label="Email" htmlFor="email" error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => handleChange("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={fieldClassName(Boolean(errors.email))}
          placeholder="jane@company.com"
        />
      </FormField>

      <FormField label="Budget Range" htmlFor="budget" error={errors.budget}>
        <input
          id="budget"
          name="budget"
          type="text"
          value={values.budget}
          onChange={(e) => handleChange("budget", e.target.value)}
          aria-invalid={Boolean(errors.budget)}
          aria-describedby={errors.budget ? "budget-error" : undefined}
          className={fieldClassName(Boolean(errors.budget))}
          placeholder="e.g. $5,000 - $10,000"
        />
      </FormField>

      <FormField label="Message" htmlFor="message" error={errors.message}>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={fieldClassName(Boolean(errors.message))}
          placeholder="Tell us a bit about your project…"
        />
      </FormField>

      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}

      <button type="submit" disabled={submitState === "submitting"} className="glass-button-primary w-full">
        {submitState === "submitting" ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
