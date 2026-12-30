import { describe, it, expect } from 'vitest';
import { validateEmail, validatePhone, validateDemoForm } from '../formValidation';

describe('formValidation helpers', () => {
  it('validates emails accurately', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('bad-email')).toBeTruthy();
    expect(validateEmail('student@gra.in')).toBe('');
  });

  it('validates 10+ digit phone numbers accurately', () => {
    expect(validatePhone('')).toBeTruthy();
    expect(validatePhone('12345')).toBeTruthy();
    expect(validatePhone('+91 9922552891')).toBe('');
  });

  it('validates DemoLectureForm required fields (name, phone, city, grade)', () => {
    const emptyErrors = validateDemoForm({});
    expect(Object.keys(emptyErrors).sort()).toEqual(['city', 'grade', 'name', 'phone']);

    const validMinimal = validateDemoForm({
      name: 'Riya Sharma',
      phone: '9876543210',
      city: 'Pune',
      grade: 'Secondary (Grade 6–8)',
    });
    expect(validMinimal).toEqual({});

    const badOptionalEmail = validateDemoForm({
      name: 'Riya Sharma',
      phone: '9876543210',
      city: 'Pune',
      grade: 'Secondary (Grade 6–8)',
      email: 'invalid-email',
    });
    expect(badOptionalEmail.email).toBeTruthy();
  });
});
