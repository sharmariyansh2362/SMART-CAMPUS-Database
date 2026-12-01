const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    departmentCode: {
      type: String,
      required: [true, 'Department code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    departmentName: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true
    },
    hodName: {
      type: String,
      trim: true,
      default: ''
    },
    establishedYear: {
      type: Number,
      required: true,
      min: 1950,
      max: 2030,
      default: 2005
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^.+@.+\..+$/, 'Please enter a valid email address']
    }
  },
  {
    collection: 'Departments',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

module.exports = mongoose.model('Department', departmentSchema);
