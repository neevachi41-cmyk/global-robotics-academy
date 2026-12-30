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

  it('validates DemoLectureForm required fields', () => {
    const emptyErrors = validateDemoForm({});
    expect(Object.keys(emptyErrors).length).toBeGreaterThan(0);

    const validErrors = validateDemoForm({
      name: 'Riya Sharma',
      email: 'riya@example.com',
      phone: '9876543210',
      city: 'Pune',
      locality: 'Baner',
      classType: 'Online',
      grade: 'Grade 7',
    });
    expect(validErrors).toEqual({});
  });
});
