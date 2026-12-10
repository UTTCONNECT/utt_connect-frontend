const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function getEmailDomain(value: string): string {
  const email = normalizeEmail(value);
  const at = email.lastIndexOf('@');
  return at === -1 ? '' : email.slice(at + 1);
}

export function normalizeDomain(value: string): string {
  return value.trim().toLowerCase().replace(/^@/, '');
}

export function isInstitutionalEmail(value: string, allowedDomains: readonly string[]): boolean {
  const email = normalizeEmail(value);
  if (!EMAIL_PATTERN.test(email)) {
    return false;
  }

  const domain = getEmailDomain(email);
  return allowedDomains
    .map((item) => normalizeDomain(item))
    .filter((item) => item.length > 0)
    .includes(domain);
}

export function describeAllowedEmailDomains(allowedDomains: readonly string[]): string {
  return allowedDomains
    .map((item) => normalizeDomain(item))
    .filter((item) => item.length > 0)
    .map((item) => `@${item}`)
    .join(' o ');
}
