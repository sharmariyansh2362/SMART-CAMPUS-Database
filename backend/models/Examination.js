const mongoose = require('mongoose');

const examinationSchema = new mongoose.Schema(
  {
    examName: {
      type: String,
      required: [true, 'Exam name is required'],
      trim: true
    },
    examType: {
      type: String,
      enum: ['Internal', 'External', 'Mid-Term', 'Final', 'Practical'],
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    semesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true
    },
    examDate: {
      type: Date,
      default: Date.now
    },
    maxInternalMarks: {
      type: Number,
      required: true,
      min: 0,
      default: 40
    },
    maxExternalMarks: {
      type: Number,
      required: true,
      min: 0,
      default: 60
    },
    totalMaxMarks: {
      type: Number,
      required: true,
      min: 1,
      default: 100
    }
  },
  {
    collection: 'Examinations',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

examinationSchema.index({ courseId: 1, semesterId: 1 });
examinationSchema.index({ examType: 1 });

module.exports = mongoose.model('Examination', examinationSchema);
