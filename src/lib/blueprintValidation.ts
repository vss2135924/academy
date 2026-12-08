export const QUERY_CATEGORIES = [
  'Architecture Review',
  'Product Build',
  'Security & Compliance',
  'Partnership',
  'General Support',
] as const;

export type QueryCategory = (typeof QUERY_CATEGORIES)[number];

export const QUERY_PRIORITIES = ['Standard', 'Urgent', 'Strategic'] as const;

export type QueryPriority = (typeof QUERY_PRIORITIES)[number];

export const QUERY_STATUSES = ['Submitted', 'In Review', 'Resolved'] as const;

export type QueryStatus = (typeof QUERY_STATUSES)[number];

// Verbatim boundary constants and patterns synchronized with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  uid: { minLength: 1, maxLength: 128, pattern: /^[a-zA-Z0-9_-]+$/ },
  displayName: { minLength: 1, maxLength: 100 },
  authorName: { minLength: 2, maxLength: 100 },
  email: { minLength: 3, maxLength: 160, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  organization: { minLength: 2, maxLength: 100 },
  subject: { minLength: 5, maxLength: 120 },
  message: { minLength: 20, maxLength: 2000 },
  phone: { minLength: 0, maxLength: 30, pattern: /^[0-9+\-()\s]*$/ },
} as const;

export interface QueryFormInput {
  authorName: string;
  organization: string;
  category: QueryCategory;
  priority: QueryPriority;
  subject: string;
  message: string;
  phone: string;
}

export interface QueryValidationErrors {
  authorName?: string;
  organization?: string;
  subject?: string;
  message?: string;
  phone?: string;
}

export function sanitizeQueryInput(input: QueryFormInput): QueryFormInput {
  return {
    authorName: input.authorName.trim().slice(0, VALIDATION_LIMITS.authorName.maxLength),
    organization: input.organization.trim().slice(0, VALIDATION_LIMITS.organization.maxLength),
    category: QUERY_CATEGORIES.includes(input.category) ? input.category : 'Architecture Review',
    priority: QUERY_PRIORITIES.includes(input.priority) ? input.priority : 'Standard',
    subject: input.subject.trim().slice(0, VALIDATION_LIMITS.subject.maxLength),
    message: input.message.trim().slice(0, VALIDATION_LIMITS.message.maxLength),
    phone: input.phone.trim().slice(0, VALIDATION_LIMITS.phone.maxLength),
  };
}

export function validateQueryInput(input: QueryFormInput): QueryValidationErrors {
  const errors: QueryValidationErrors = {};
  const clean = sanitizeQueryInput(input);

  if (clean.authorName.length < VALIDATION_LIMITS.authorName.minLength) {
    errors.authorName = `Full name must be at least ${VALIDATION_LIMITS.authorName.minLength} characters.`;
  }

  if (clean.organization.length < VALIDATION_LIMITS.organization.minLength) {
    errors.organization = `Organization name must be at least ${VALIDATION_LIMITS.organization.minLength} characters.`;
  }

  if (clean.subject.length < VALIDATION_LIMITS.subject.minLength) {
    errors.subject = `Subject must be at least ${VALIDATION_LIMITS.subject.minLength} characters.`;
  }

  if (clean.message.length < VALIDATION_LIMITS.message.minLength) {
    errors.message = `Please provide at least ${VALIDATION_LIMITS.message.minLength} characters of detail.`;
  }

  if (clean.phone.length > 0 && !VALIDATION_LIMITS.phone.pattern.test(clean.phone)) {
    errors.phone = 'Phone number may only contain digits, spaces, +, -, and parentheses.';
  }

  return errors;
}
