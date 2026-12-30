const jwt = require('jsonwebtoken');

const JWT_SECRET = () => process.env.JWT_SECRET || 'your-secret-key';

/**
 * Verify JWT Bearer token and attach req.user = { adminId, role, username }.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please sign in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET());
    if (decoded.purpose === '2fa') {
      return res.status(401).json({ message: '2FA verification is required before accessing this resource.' });
    }
    req.user = {
      adminId: String(decoded.adminId),
      role: decoded.role || 'admin',
      username: decoded.username || '',
    };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or invalid token. Please sign in again.' });
  }
}

/**
 * Enforce super-admin privileges.
 */
function requireSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'super-admin') {
    return res.status(403).json({ message: 'Forbidden: Super-admin access required.' });
  }
  return next();
}

/**
 * Row-Level Security (RLS) filter helper:
 * - super-admin sees all rows
 * - regular admin / user only sees rows where ownerId === req.user.adminId
 */
function applyRowScope(req, baseFilter = {}) {
  if (req.user && req.user.role === 'super-admin') {
    return { ...baseFilter };
  }
  return {
    ...baseFilter,
    ownerId: req.user?.adminId || null,
  };
}

/**
 * Row-Level Security (RLS) single-record ownership check.
 */
function canAccessRow(req, ownerId) {
  if (!req.user) return false;
  if (req.user.role === 'super-admin') return true;
  return Boolean(ownerId) && String(ownerId) === String(req.user.adminId);
}

function requireStudentAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ message: 'Please sign in to view your profile.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET());
    if (!decoded.userId || decoded.role !== 'student') {
      return res.status(401).json({ message: 'Invalid student session. Please sign in again.' });
    }
    req.student = {
      userId: String(decoded.userId),
      email: decoded.email || '',
      name: decoded.name || '',
    };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

module.exports = {
  requireAuth,
  requireSuperAdmin,
  requireStudentAuth,
  applyRowScope,
  canAccessRow,
};
