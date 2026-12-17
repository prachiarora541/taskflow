export const passwordRequirements = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
  {
    label: "One special character",
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

export function validatePassword(value) {
  return (
    passwordRequirements.every(({ test }) => test(value)) ||
    "Use at least 8 characters, including uppercase, lowercase, a number, and a special character."
  );
}

export function validateUsername(value) {
  return (
    /^[a-zA-Z0-9_]{3,20}$/.test(value.trim()) ||
    "Use 3–20 letters, numbers, or underscores."
  );
}

export function validatePhoneNumber(value) {
  const phone = value.trim();
  if (!phone) return true;
  if (!/^\+?[\d\s()-]+$/.test(phone)) {
    return "Enter a valid phone number.";
  }
  const digitCount = phone.replace(/\D/g, "").length;
  return (
    (digitCount >= 7 && digitCount <= 15) ||
    "Phone number must contain 7–15 digits."
  );
}

export function normalizeEmail(value) {
  return value.trim().toLowerCase();
}
