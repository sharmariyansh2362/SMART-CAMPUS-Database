const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    facultyCode: {
      type: String,
      required: [true, 'Faculty code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^.+@.+\..+$/, 'Please enter a valid email address']
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required']
    },
    designation: {
      type: String,
      enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Visiting Faculty', 'HOD'],
      required: true,
      default: 'Assistant Professor'
    },
    specialization: {
      type: [String],
      default: []
    },
    joiningDate: {
      type: Date,
      default: Date.now
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: 1
    }
  },
  {
    collection: 'Faculty',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

facultySchema.index({ departmentId: 1 });
facultySchema.index({ firstName: 'text', lastName: 'text', specialization: 'text' });

module.exports = mongoose.model('Faculty', facultySchema);
