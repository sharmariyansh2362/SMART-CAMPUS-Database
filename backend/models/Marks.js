const mongoose = require('mongoose');

const computeGradeDetails = ({ internalMarks = 0, externalMarks = 0, isAbsent = false }) => {
  const internal = Number(internalMarks) || 0;
  const external = Number(externalMarks) || 0;
  const totalMarks = Number((internal + external).toFixed(2));

  if (isAbsent) {
    return { totalMarks: 0, grade: 'AB', gradePoint: 0, status: 'Absent' };
  }

  let grade = 'F';
  let gradePoint = 0;
  let status = 'Fail';

  if (totalMarks >= 90) {
    grade = 'O';
    gradePoint = 10;
    status = 'Pass';
  } else if (totalMarks >= 80) {
    grade = 'A+';
    gradePoint = 9;
    status = 'Pass';
  } else if (totalMarks >= 70) {
    grade = 'A';
    gradePoint = 8;
    status = 'Pass';
  } else if (totalMarks >= 60) {
    grade = 'B+';
    gradePoint = 7;
    status = 'Pass';
  } else if (totalMarks >= 50) {
    grade = 'B';
    gradePoint = 6;
    status = 'Pass';
  } else if (totalMarks >= 40) {
    grade = 'C';
    gradePoint = 5;
    status = 'Pass';
  }

  // External minimum passing threshold (min 21/60 required)
  if (external < 21 && status === 'Pass') {
    grade = 'F';
    gradePoint = 0;
    status = 'Fail';
  }

  return { totalMarks, grade, gradePoint, status };
};

const marksSchema = new mongoose.Schema(
  {
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Examination',
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    internalMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0
    },
    externalMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0
    },
    grade: {
      type: String,
      enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'F', 'AB'],
      required: true,
      default: 'F'
    },
    gradePoint: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0
    },
    status: {
      type: String,
      enum: ['Pass', 'Fail', 'Absent'],
      required: true,
      default: 'Fail'
    },
    evaluationDate: {
      type: Date,
      default: Date.now
    },
    comments: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    collection: 'Marks',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

marksSchema.pre('validate', function (next) {
  const isAbsent = this.status === 'Absent' || this.grade === 'AB';
  const computed = computeGradeDetails({
    internalMarks: this.internalMarks,
    externalMarks: this.externalMarks,
    isAbsent
  });
  this.totalMarks = computed.totalMarks;
  this.grade = computed.grade;
  this.gradePoint = computed.gradePoint;
  this.status = computed.status;
  next();
});

marksSchema.index({ examId: 1, studentId: 1 }, { unique: true });
marksSchema.index({ courseId: 1, status: 1 });
marksSchema.index({ studentId: 1, gradePoint: -1 });
marksSchema.index({ totalMarks: -1 });

const Marks = mongoose.model('Marks', marksSchema);
Marks.computeGradeDetails = computeGradeDetails;

module.exports = Marks;
