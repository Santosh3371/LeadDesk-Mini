export interface LeadFormValues {
  name: string;
  email: string;
  budget: string;
  message: string;
}

export type LeadFormErrors = Partial<Record<keyof LeadFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  budget: { min: 1, max: 100 },
  message: { min: 10, max: 2000 },
} as const;

/**
 * Single source of truth for lead form rules, run on both the client
 * (instant feedback) and the server (the only copy that is trusted).
 */
export function validateLeadForm(values: LeadFormValues): LeadFormErrors {
  const errors: LeadFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length < LIMITS.name.min) {
    errors.name = `Name must be at least ${LIMITS.name.min} characters.`;
  } else if (name.length > LIMITS.name.max) {
    errors.name = `Name must be under ${LIMITS.name.max} characters.`;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address.";
  } else if (email.length > LIMITS.email.max) {
    errors.email = `Email must be under ${LIMITS.email.max} characters.`;
  }

  const budget = values.budget.trim();
  if (!budget) {
    errors.budget = "Budget range is required.";
  } else if (budget.length > LIMITS.budget.max) {
    errors.budget = `Budget must be under ${LIMITS.budget.max} characters.`;
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = "Message is required.";
  } else if (message.length < LIMITS.message.min) {
    errors.message = `Message must be at least ${LIMITS.message.min} characters.`;
  } else if (message.length > LIMITS.message.max) {
    errors.message = `Message must be under ${LIMITS.message.max} characters.`;
  }

  return errors;
}

export function hasErrors(errors: LeadFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
