export const AUTH_CHANGED_EVENT = 'gra-auth-changed';

export function computeOverallCompletion(purchasedCourses = []) {
  if (!Array.isArray(purchasedCourses) || purchasedCourses.length === 0) {
    return 0;
  }
  const total = purchasedCourses.reduce(
    (sum, course) => sum + Math.min(100, Math.max(0, Number(course?.completionPercent) || 0)),
    0
  );
  return Math.round(total / purchasedCourses.length);
}

export function isStudentLoggedIn() {
  if (typeof window === 'undefined') return false;
  return (
    localStorage.getItem('isAuthenticated') === 'true' ||
    Boolean(localStorage.getItem('userToken'))
  );
}

export function getStudentToken() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('userToken') || '';
}

export function getStoredStudentProfile() {
  if (typeof window === 'undefined') return null;
  const loggedIn = isStudentLoggedIn();
  if (!loggedIn) return null;

  try {
    const raw = localStorage.getItem('userProfile');
    if (raw) {
      const parsed = JSON.parse(raw);
      const courses = Array.isArray(parsed.purchasedCourses) ? parsed.purchasedCourses : [];
      return {
        ...parsed,
        purchasedCourses: courses,
        overallCompletion:
          parsed.overallCompletion !== undefined
            ? parsed.overallCompletion
            : computeOverallCompletion(courses),
      };
    }
  } catch {
    // Ignore malformed cached JSON
  }

  const email = localStorage.getItem('userEmail') || '';
  const name = localStorage.getItem('userName') || email.split('@')[0] || 'Student';
  return {
    name,
    email,
    phone: '',
    city: '',
    school: '',
    grade: '',
    parentName: '',
    bio: '',
    purchasedCourses: [],
    overallCompletion: 0,
  };
}

export function notifyAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}

export function setStudentSession({ token, user }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('isAuthenticated', 'true');
  if (token) {
    localStorage.setItem('userToken', token);
  }
  if (user) {
    if (user.email) localStorage.setItem('userEmail', user.email);
    if (user.name) localStorage.setItem('userName', user.name);
    const courses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
    const normalized = {
      ...user,
      purchasedCourses: courses,
      overallCompletion:
        user.overallCompletion !== undefined
          ? user.overallCompletion
          : computeOverallCompletion(courses),
    };
    localStorage.setItem('userProfile', JSON.stringify(normalized));
  }
  notifyAuthChanged();
}

export function updateStoredStudentProfile(user) {
  if (typeof window === 'undefined' || !user) return;
  if (user.email) localStorage.setItem('userEmail', user.email);
  if (user.name) localStorage.setItem('userName', user.name);
  const courses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
  const normalized = {
    ...user,
    purchasedCourses: courses,
    overallCompletion:
      user.overallCompletion !== undefined
        ? user.overallCompletion
        : computeOverallCompletion(courses),
  };
  localStorage.setItem('userProfile', JSON.stringify(normalized));
  notifyAuthChanged();
}

export function clearStudentSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('userToken');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  localStorage.removeItem('userProfile');
  notifyAuthChanged();
}

export function getUserInitials(name = '', email = '') {
  const cleanName = String(name || '').trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = String(email || '').trim();
  return cleanEmail ? cleanEmail[0].toUpperCase() : 'U';
}
