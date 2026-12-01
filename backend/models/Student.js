const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    pincode: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const guardianSchema = new mongoose.Schema(
  {
    guardianName: { type: String, trim: true, default: '' },
    relation: { type: String, trim: true, default: 'Father' },
    phone: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    studentRoll: {
      type: String,
      required: [true, 'Student roll number is required'],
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
    currentSemesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Current semester is required']
    },
    enrollmentYear: {
      type: Number,
      required: true,
      min: 2000,
      max: 2035
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
      default: 'Male'
    },
    dateOfBirth: {
      type: Date
    },
    address: {
      type: addressSchema,
      default: () => ({})
    },
    guardian: {
      type: guardianSchema,
      default: () => ({})
    }
  },
  {
    collection: 'Students',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

studentSchema.index({ departmentId: 1, currentSemesterId: 1 });
studentSchema.index({ enrollmentYear: 1 });
studentSchema.index({ firstName: 'text', lastName: 'text' });

module.exports = mongoose.model('Student', studentSchema);
