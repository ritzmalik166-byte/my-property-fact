/*
  Lead form validation for /l-p/Eldeco-terraNsol (sidebar, mobile hero, final CTA, popups).
  Self-contained — no imports from the shared app code.
*/

/** Letters + single spaces only (no digits, no special characters). */
export const NAME_REGEX = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
export const NAME_MIN = 3;
export const NAME_MAX = 60;

/** Indian mobile: 10 digits starting 6–9. */
export const PHONE_REGEX = /^[6-9]\d{9}$/;

export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
export const EMAIL_MAX = 100;

export const MESSAGE_MAX = 500;

/** Live input filter for the name field: drop anything that isn't a letter or space. */
export function sanitizeNameInput(value) {
  return String(value ?? "").replace(/[^A-Za-z ]/g, "").replace(/ {2,}/g, " ").slice(0, NAME_MAX);
}

/** Live input filter for the phone field: digits only, max 10. */
export function sanitizePhoneInput(value) {
  return String(value ?? "").replace(/\D/g, "").slice(0, 10);
}

/** "+91 98765 43210" / "098765 43210" / "9876543210" → "9876543210". */
export function normalizePhone(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function validateName(name) {
  if (!name) return "Please enter your name.";
  if (!NAME_REGEX.test(name)) return "Name can contain letters and spaces only.";
  if (name.replace(/ /g, "").length < NAME_MIN) return `Name must be at least ${NAME_MIN} letters.`;
  if (name.length > NAME_MAX) return `Name must be under ${NAME_MAX} characters.`;
  return "";
}

export function validatePhone(phone) {
  if (!phone) return "Please enter your mobile number.";
  if (phone.length !== 10) return "Mobile number must be 10 digits.";
  if (!PHONE_REGEX.test(phone)) return "Enter a valid Indian mobile number (starts with 6, 7, 8 or 9).";
  if (/^(\d)\1{9}$/.test(phone)) return "Enter a valid mobile number.";
  return "";
}

export function validateEmail(email) {
  if (!email) return "Please enter your email address.";
  if (email.length > EMAIL_MAX || !EMAIL_REGEX.test(email)) return "Enter a valid email address.";
  return "";
}

/** Optional — only the length is checked. */
export function validateMessage(message) {
  if (message.length > MESSAGE_MAX) return `Message must be under ${MESSAGE_MAX} characters.`;
  return "";
}

/** Returns { name, phone, email, message } error strings ("" = valid) and `isValid`. */
export function validateLead(lead) {
  const errors = {
    name: validateName(lead.name),
    phone: validatePhone(lead.phone),
    email: validateEmail(lead.email),
    message: validateMessage(lead.message),
  };
  return { errors, isValid: !Object.values(errors).some(Boolean) };
}
