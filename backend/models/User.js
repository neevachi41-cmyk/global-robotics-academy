const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const purchasedCourseSchema = new mongoose.Schema(
  {
    programSlug: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    badge: {
      type: String,
      default: 'Course',
      trim: true,
    },
    category: {
      type: String,
      default: 'Robotics',
      trim: true,
    },
    price: {
      type: String,
      default: '',
      trim: true,
    },
    duration: {
      type: String,
      default: '',
      trim: true,
    },
    purchasedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'In Progress',
    },
    completionPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedPhases: [
      {
        type: Number,
      },
    ],
    totalPhases: {
      type: Number,
      default: 4,
      min: 1,
    },
    certificateIssued: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    default: '',
    trim: true,
  },
  city: {
    type: String,
    default: '',
    trim: true,
  },
  school: {
    type: String,
    default: '',
    trim: true,
  },
  grade: {
    type: String,
    default: '',
    trim: true,
  },
  parentName: {
    type: String,
    default: '',
    trim: true,
  },
  bio: {
    type: String,
    default: '',
    trim: true,
  },
  purchasedCourses: {
    type: [purchasedCourseSchema],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function hashPassword(next) {
  this.updatedAt = Date.now();
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeProfile = function toSafeProfile() {
  const courses = Array.isArray(this.purchasedCourses) ? this.purchasedCourses : [];
  const overallCompletion =
    courses.length > 0
      ? Math.round(
          courses.reduce((sum, c) => sum + (Number(c.completionPercent) || 0), 0) / courses.length
        )
      : 0;

  return {
    id: this._id,
    _id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone || '',
    city: this.city || '',
    school: this.school || '',
    grade: this.grade || '',
    parentName: this.parentName || '',
    bio: this.bio || '',
    purchasedCourses: courses,
    overallCompletion,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('User', userSchema);
