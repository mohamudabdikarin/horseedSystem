import mongoose from 'mongoose';

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  mark: {
    type: Number,
    required: true,
    min: 0,
    max: 100, // e.g., 90
  },
});

// Prevent a student from having two grades for the same course
gradeSchema.index({ student: 1, course: 1 }, { unique: true });

const Grade = mongoose.model('Grade', gradeSchema);
export default Grade;