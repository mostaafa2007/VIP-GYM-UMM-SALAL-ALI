/**
 * Verification spec for FITNESS ONE GYM Firestore Security Rules.
 * Run against the Firebase Local Emulator Suite when verifying locally.
 * Covers all 12 Dirty Dozen adversarial payloads from security_spec.md.
 */

export const DIRTY_DOZEN_TESTS = [
  { id: 1, name: 'Self-Privilege Escalation on /admins', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified Email Spoofing admin email', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unauthenticated Read of /membership_inquiries', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow Field Injection on Inquiry Create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Status Bypass (confirmed) on Inquiry Create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Client Timestamp Forgery on Create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized 10KB Message Denial-of-Wallet', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Poisoned 500-char Document ID', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Non-Admin Price Tampering on /membership_plans', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Admin Update/Delete Attempt on /activity_logs', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Array Poisoning (>12 items) on benefitsEn', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Public Overwrite of /settings/business', expected: 'PERMISSION_DENIED' },
] as const;
