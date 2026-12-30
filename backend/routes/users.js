const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth, requireStudentAuth } = require('../middleware/auth');

const JWT_SECRET = () => process.env.JWT_SECRET || 'your-secret-key';

function issueStudentToken(user) {
  const token = jwt.sign(
    { userId: user._id, email: user.email, name: user.name, role: 'student' },
    JWT_SECRET(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  return {
    token,
    user: user.toSafeProfile(),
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

// Student Signup
router.post('/signup', async (req, res) => {
  try {
    const dbReady = await waitForDbReady(5000);
    if (!dbReady) {
      return res.status(503).json({
        message: 'Database is currently unavailable. Please try again in a moment.',
      });
    }

    const { name, email, password, phone, city, school, grade, parentName } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists. Please sign in.' });
    }

    const user = new User({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: phone ? String(phone).trim() : '',
      city: city ? String(city).trim() : '',
      school: school ? String(school).trim() : '',
      grade: grade ? String(grade).trim() : '',
      parentName: parentName ? String(parentName).trim() : '',
    });

    await user.save();
    return res.status(201).json(issueStudentToken(user));
  } catch (error) {
    return res.status(500).json({ message: 'Error creating account', error: error.message });
  }
});

// Student Login
router.post('/login', async (req, res) => {
  try {
    const dbReady = await waitForDbReady(5000);
    if (!dbReady) {
      return res.status(503).json({
        message: 'Database is currently unavailable. Please try again in a moment.',
      });
    }

    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'No account found with that email. Please create an account first.' });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    return res.json(issueStudentToken(user));
  } catch (error) {
    return res.status(500).json({ message: 'Error signing in', error: error.message });
  }
});

// Get logged-in student profile + purchased courses + completion %
router.get('/me', requireStudentAuth, async (req, res) => {
  try {
    const user = await User.findById(req.student.userId);
    if (!user) {
      return res.status(404).json({ message: 'Student account not found.' });
    }
    return res.json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// Update logged-in student basic details (or password)
router.put('/me', requireStudentAuth, async (req, res) => {
  try {
    const user = await User.findById(req.student.userId);
    if (!user) {
      return res.status(404).json({ message: 'Student account not found.' });
    }

    const editableFields = ['name', 'phone', 'city', 'school', 'grade', 'parentName', 'bio'];
    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.newPassword) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password.' });
      }
      const validCurrent = await user.comparePassword(String(req.body.currentPassword));
      if (!validCurrent) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
      if (String(req.body.newPassword).length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' });
      }
      user.password = String(req.body.newPassword);
    }

    await user.save();
    return res.json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// Enroll / add purchased course for logged-in student
router.post('/me/courses/enroll', requireStudentAuth, async (req, res) => {
  try {
    const user = await User.findById(req.student.userId);
    if (!user) {
      return res.status(404).json({ message: 'Student account not found.' });
    }

    const { programSlug, title, badge, category, price, duration, totalPhases } = req.body;
    if (!programSlug || !title) {
      return res.status(400).json({ message: 'Course slug and title are required.' });
    }

    const already = user.purchasedCourses.find((c) => c.programSlug === programSlug);
    if (already) {
      return res.json(user.toSafeProfile());
    }

    user.purchasedCourses.push({
      programSlug: String(programSlug).trim(),
      title: String(title).trim(),
      badge: badge ? String(badge).trim() : 'Course',
      category: category ? String(category).trim() : 'Robotics',
      price: price ? String(price).trim() : '',
      duration: duration ? String(duration).trim() : '',
      totalPhases: Math.max(1, Number(totalPhases) || 4),
      completionPercent: 0,
      completedPhases: [],
      status: 'In Progress',
      certificateIssued: false,
      purchasedAt: new Date(),
    });

    await user.save();
    return res.status(201).json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error enrolling in course', error: error.message });
  }
});

// Update logged-in student course progress (phase checklist or completion %)
router.put('/me/courses/:slug/progress', requireStudentAuth, async (req, res) => {
  try {
    const user = await User.findById(req.student.userId);
    if (!user) {
      return res.status(404).json({ message: 'Student account not found.' });
    }

    const course = user.purchasedCourses.find((c) => c.programSlug === req.params.slug);
    if (!course) {
      return res.status(404).json({ message: 'Course not found in your purchased courses.' });
    }

    if (Array.isArray(req.body.completedPhases)) {
      const total = Math.max(1, Number(req.body.totalPhases) || course.totalPhases || 4);
      const uniquePhases = [...new Set(req.body.completedPhases.map(Number).filter((n) => n >= 0 && n < total))];
      course.totalPhases = total;
      course.completedPhases = uniquePhases;
      course.completionPercent = Math.min(100, Math.round((uniquePhases.length / total) * 100));
    } else if (req.body.completionPercent !== undefined) {
      course.completionPercent = Math.min(100, Math.max(0, Math.round(Number(req.body.completionPercent) || 0)));
    }

    if (course.completionPercent >= 100) {
      course.status = 'Completed';
      course.certificateIssued = true;
    } else if (course.completionPercent > 0) {
      course.status = 'In Progress';
    } else {
      course.status = 'Not Started';
    }

    await user.save();
    return res.json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error updating course progress', error: error.message });
  }
});

// ================= ADMIN STUDENT MANAGEMENT ROUTES =================

// List all students
router.get('/admin/all', requireAuth, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users.map((u) => u.toSafeProfile()));
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

// Admin assigns a purchased course to a student
router.post('/admin/:id/courses', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const { programSlug, title, badge, category, price, duration, completionPercent, totalPhases, certificateIssued, notes } = req.body;
    if (!programSlug || !title) {
      return res.status(400).json({ message: 'Program slug and title are required.' });
    }

    const existing = user.purchasedCourses.find((c) => c.programSlug === programSlug);
    if (existing) {
      return res.status(400).json({ message: 'Student already has this course assigned.' });
    }

    const pct = Math.min(100, Math.max(0, Math.round(Number(completionPercent) || 0)));
    user.purchasedCourses.push({
      programSlug: String(programSlug).trim(),
      title: String(title).trim(),
      badge: badge || 'Course',
      category: category || 'Robotics',
      price: price || '',
      duration: duration || '',
      totalPhases: Math.max(1, Number(totalPhases) || 4),
      completionPercent: pct,
      status: pct >= 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Not Started',
      certificateIssued: Boolean(certificateIssued) || pct >= 100,
      notes: notes || '',
      purchasedAt: new Date(),
    });

    await user.save();
    return res.status(201).json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error assigning course', error: error.message });
  }
});

// Admin updates completion %, status, or certificate for a student's purchased course
router.put('/admin/:id/courses/:courseId', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const course = user.purchasedCourses.id(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Assigned course not found.' });
    }

    if (req.body.completionPercent !== undefined) {
      course.completionPercent = Math.min(100, Math.max(0, Math.round(Number(req.body.completionPercent) || 0)));
    }
    if (req.body.status && ['Not Started', 'In Progress', 'Completed'].includes(req.body.status)) {
      course.status = req.body.status;
    } else {
      course.status =
        course.completionPercent >= 100 ? 'Completed' : course.completionPercent > 0 ? 'In Progress' : 'Not Started';
    }
    if (req.body.certificateIssued !== undefined) {
      course.certificateIssued = Boolean(req.body.certificateIssued);
    }
    if (req.body.notes !== undefined) {
      course.notes = String(req.body.notes).trim();
    }

    await user.save();
    return res.json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error updating student course', error: error.message });
  }
});

// Admin removes a course from a student
router.delete('/admin/:id/courses/:courseId', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    user.purchasedCourses = user.purchasedCourses.filter(
      (c) => String(c._id) !== String(req.params.courseId)
    );
    await user.save();
    return res.json(user.toSafeProfile());
  } catch (error) {
    return res.status(500).json({ message: 'Error removing student course', error: error.message });
  }
});

// Admin deletes a student account
router.delete('/admin/:id', requireAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    return res.json({ message: 'Student account removed.' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting student', error: error.message });
  }
});

module.exports = router;
