export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_REGEX = /^[+]?[\d\s()-]{8,16}$/;

export function validateEmail(email = '') {
  const trimmed = String(email).trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address (e.g. name@example.com).';
  return '';
}

export function validateOptionalEmail(email = '') {
  const trimmed = String(email).trim();
  if (!trimmed) return '';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address (e.g. name@example.com).';
  return '';
}

export function validatePhone(phone = '') {
  const trimmed = String(phone).trim();
  if (!trimmed) return 'Phone number is required.';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || !PHONE_REGEX.test(trimmed)) {
    return 'Please enter a valid 10-digit mobile number.';
  }
  return '';
}

export function validateRequired(value = '', label = 'This field') {
  if (!String(value || '').trim()) return `${label} is required.`;
  return '';
}

export function validateDemoForm(data = {}) {
  const errors = {};
  const nameErr = validateRequired(data.name, 'Parent / student name');
  if (nameErr) errors.name = nameErr;

  const phoneErr = validatePhone(data.phone);
  if (phoneErr) errors.phone = phoneErr;

  const cityErr = validateRequired(data.city, 'City');
  if (cityErr) errors.city = cityErr;

  const gradeErr = validateRequired(data.grade, 'Class / grade');
  if (gradeErr) errors.grade = gradeErr;

  const emailErr = validateOptionalEmail(data.email);
  if (emailErr) errors.email = emailErr;

  return errors;
}
