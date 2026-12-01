const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 8
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required']
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: [true, 'Assigned faculty is required']
    },
    semesterNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 8
    },
    syllabusModules: {
      type: [String],
      default: []
    },
    description: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    collection: 'Courses',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

courseSchema.index({ departmentId: 1, semesterNumber: 1 });
courseSchema.index({ facultyId: 1 });
courseSchema.index({ courseName: 'text', description: 'text' });

module.exports = mongoose.model('Course', courseSchema);
