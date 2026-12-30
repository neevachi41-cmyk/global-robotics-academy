import { describe, it, expect, beforeEach } from 'vitest';
import {
  computeOverallCompletion,
  isStudentLoggedIn,
  setStudentSession,
  getStoredStudentProfile,
  clearStudentSession,
  getUserInitials,
} from '../studentAuth';

describe('studentAuth utility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('computes average completion across purchased courses cleanly', () => {
    expect(computeOverallCompletion([])).toBe(0);
    expect(
      computeOverallCompletion([
        { completionPercent: 50 },
        { completionPercent: 100 },
      ])
    ).toBe(75);
    expect(
      computeOverallCompletion([{ completionPercent: 130 }, { completionPercent: -10 }])
    ).toBe(50);
  });

  it('sets, reads, and clears student session properly', () => {
    expect(isStudentLoggedIn()).toBe(false);

    setStudentSession({
      token: 'jwt-123',
      user: {
        name: 'Pranit Patil',
        email: 'pranit@example.com',
        purchasedCourses: [
          { programSlug: 'arduino-master-class', title: 'Arduino Master Class', completionPercent: 60 },
        ],
      },
    });

    expect(isStudentLoggedIn()).toBe(true);
    const stored = getStoredStudentProfile();
    expect(stored.name).toBe('Pranit Patil');
    expect(stored.overallCompletion).toBe(60);
    expect(stored.purchasedCourses).toHaveLength(1);

    clearStudentSession();
    expect(isStudentLoggedIn()).toBe(false);
    expect(getStoredStudentProfile()).toBeNull();
  });

  it('derives initials from name or email', () => {
    expect(getUserInitials('Aarav Kulkarni', 'a@b.com')).toBe('AK');
    expect(getUserInitials('Aarav', 'a@b.com')).toBe('AA');
    expect(getUserInitials('', 'student@example.com')).toBe('S');
  });
});
