const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { requireAuth, requireSuperAdmin, canAccessRow } = require('../middleware/auth');
const {
  generateBase32Secret,
  verifyTotpCode,
  buildOtpAuthUri,
  generateBackupCodes,
} = require('../utils/totp');

const JWT_SECRET = () => process.env.JWT_SECRET || 'your-secret-key';

let defaultAdminPromise = null;

async function ensureDefaultAdmin() {
  const count = await Admin.countDocuments();
  if (count > 0) return;

  if (!defaultAdminPromise) {
    defaultAdminPromise = Admin.create({
      username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
      email: process.env.DEFAULT_ADMIN_EMAIL || 'gra.stemsage@gmail.com',
      password: process.env.DEFAULT_ADMIN_PASSWORD || 'Gra@2026',
      role: 'super-admin',
    }).finally(() => {
      defaultAdminPromise = null;
    });
  }
  await defaultAdminPromise;
}

function issueFullSession(admin) {
  const token = jwt.sign(
    { adminId: admin._id, role: admin.role, username: admin.username },
    JWT_SECRET(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
  return {
    token,
    username: admin.username,
    admin: {
      id: admin._id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      twoFactorEnabled: Boolean(admin.twoFactorEnabled),
    },
  };
}

async function waitForDbReady(maxWaitMs = 5000) {
  if (mongoose.connection.readyState === 1) return true;
  const started = Date.now();
  while (mongoose.connection.readyState === 2 && Date.now() - started < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 250));
  }
  return mongoose.connection.readyState === 1;
}

// Step 1: Admin login (returns requires2FA + tempToken when 2FA is enabled)
router.post('/login', async (req, res) => {
  try {
    const dbReady = await waitForDbReady(5000);
    if (!dbReady) {
      return res.status(503).json({
        message: 'Database is not connected yet. Check MONGODB_URI and Atlas Network Access (0.0.0.0/0) on your backend.',
      });
    }
    await ensureDefaultAdmin();
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const admin = await Admin.findOne({
      $or: [{ username }, { email: username }],
    });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (admin.twoFactorEnabled && admin.twoFactorSecret) {
      const tempToken = jwt.sign(
        { adminId: admin._id, purpose: '2fa' },
        JWT_SECRET(),
        { expiresIn: '5m' }
      );
      return res.json({
        requires2FA: true,
        tempToken,
        username: admin.username,
        message: 'Enter the 6-digit code from your authenticator app.',
      });
    }

    return res.json(issueFullSession(admin));
  } catch (error) {
    return res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Step 2: Verify 2FA TOTP code (or one-time backup code)
router.post('/verify-2fa', async (req, res) => {
  try {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) {
      return res.status(400).json({ message: 'Verification code is required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(tempToken, JWT_SECRET());
    } catch {
      return res.status(401).json({ message: '2FA session expired. Please sign in again.' });
    }

    if (decoded.purpose !== '2fa') {
      return res.status(401).json({ message: 'Invalid 2FA token.' });
    }

    const admin = await Admin.findById(decoded.adminId);
    if (!admin || !admin.twoFactorEnabled || !admin.twoFactorSecret) {
      return res.status(401).json({ message: '2FA is not active for this account.' });
    }

    const cleanCode = String(code).trim().toUpperCase();
    const totpValid = verifyTotpCode(admin.twoFactorSecret, cleanCode);

    let backupUsed = false;
    if (!totpValid && Array.isArray(admin.twoFactorBackupCodes)) {
      const idx = admin.twoFactorBackupCodes.indexOf(cleanCode);
      if (idx !== -1) {
        backupUsed = true;
        admin.twoFactorBackupCodes.splice(idx, 1);
        await admin.save();
      }
    }

    if (!totpValid && !backupUsed) {
      return res.status(401).json({ message: 'Invalid 6-digit authenticator code or backup code.' });
    }

    return res.json(issueFullSession(admin));
  } catch (error) {
    return res.status(500).json({ message: 'Error verifying 2FA code', error: error.message });
  }
});

// Get currently authenticated admin profile (RLS: own row)
router.get('/me', requireAuth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.adminId).select('-password -twoFactorSecret -twoFactorBackupCodes');
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    return res.json(admin);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// Start 2FA setup (generates Base32 secret & QR code URI for the logged-in admin)
router.post('/2fa/setup', requireAuth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.adminId);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const secret = generateBase32Secret(20);
    admin.twoFactorSecret = secret;
    await admin.save();

    const otpauthUrl = buildOtpAuthUri({
      secret,
      accountName: admin.email || admin.username,
      issuer: 'Global Robotics Academy',
    });
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(otpauthUrl)}`;

    return res.json({ secret, otpauthUrl, qrUrl });
  } catch (error) {
    return res.status(500).json({ message: 'Error setting up 2FA', error: error.message });
  }
});

// Confirm & enable 2FA with a valid 6-digit code
router.post('/2fa/enable', requireAuth, async (req, res) => {
  try {
    const { code } = req.body;
    const admin = await Admin.findById(req.user.adminId);
    if (!admin || !admin.twoFactorSecret) {
      return res.status(400).json({ message: 'Please start 2FA setup first.' });
    }

    if (!verifyTotpCode(admin.twoFactorSecret, code)) {
      return res.status(400).json({ message: 'Invalid 6-digit code. Please check your authenticator app and try again.' });
    }

    const backupCodes = generateBackupCodes(6);
    admin.twoFactorEnabled = true;
    admin.twoFactorBackupCodes = backupCodes;
    await admin.save();

    return res.json({
      message: '2-Factor Authentication enabled successfully.',
      twoFactorEnabled: true,
      backupCodes,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error enabling 2FA', error: error.message });
  }
});

// Disable 2FA (requires current password)
router.post('/2fa/disable', requireAuth, async (req, res) => {
  try {
    const { password } = req.body;
    const admin = await Admin.findById(req.user.adminId);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await admin.comparePassword(password || '');
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password.' });
    }

    admin.twoFactorEnabled = false;
    admin.twoFactorSecret = '';
    admin.twoFactorBackupCodes = [];
    await admin.save();

    return res.json({ message: '2-Factor Authentication disabled.', twoFactorEnabled: false });
  } catch (error) {
    return res.status(500).json({ message: 'Error disabling 2FA', error: error.message });
  }
});

// Create admin (super-admin only)
router.post('/', requireAuth, requireSuperAdmin, async (req, res) => {
  try {
    const admin = new Admin(req.body);
    await admin.save();
    res.status(201).json({
      id: admin._id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    res.status(400).json({ message: 'Error creating admin', error: error.message });
  }
});

// Get admins (RLS: super-admin sees all; standard admin sees only their own row)
router.get('/', requireAuth, async (req, res) => {
  try {
    const filter = req.user.role === 'super-admin' ? {} : { _id: req.user.adminId };
    const admins = await Admin.find(filter).select('-password -twoFactorSecret -twoFactorBackupCodes');
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admins', error: error.message });
  }
});

// Get admin by ID (RLS: own row or super-admin)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    if (!canAccessRow(req, req.params.id)) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own account.' });
    }
    const admin = await Admin.findById(req.params.id).select('-password -twoFactorSecret -twoFactorBackupCodes');
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin', error: error.message });
  }
});

// Update admin (RLS: own row or super-admin; non-super-admin cannot escalate role)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    if (!canAccessRow(req, req.params.id)) {
      return res.status(403).json({ message: 'Forbidden: You can only update your own account.' });
    }
    const { password, role, ...updateData } = req.body;
    const admin = await Admin.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    Object.assign(admin, updateData);
    if (role && req.user.role === 'super-admin') {
      admin.role = role;
    }
    if (password) {
      admin.password = password;
    }

    await admin.save();
    res.json({
      id: admin._id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      twoFactorEnabled: Boolean(admin.twoFactorEnabled),
    });
  } catch (error) {
    res.status(400).json({ message: 'Error updating admin', error: error.message });
  }
});

// Delete admin (super-admin only)
router.delete('/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.adminId)) {
      return res.status(400).json({ message: 'You cannot delete your own active account.' });
    }
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json({ message: 'Admin deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting admin', error: error.message });
  }
});

module.exports = router;
