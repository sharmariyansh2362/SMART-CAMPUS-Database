const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema(
  {
    semesterName: {
      type: String,
      required: [true, 'Semester name is required'],
      trim: true
    },
    semesterNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 8
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    },
    startDate: {
      type: Date
    },
    endDate: {
      type: Date
    }
  },
  {
    collection: 'Semesters',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

semesterSchema.index({ semesterNumber: 1, academicYear: 1 }, { unique: true });
semesterSchema.index({ isActive: 1 });

module.exports = mongoose.model('Semester', semesterSchema);
