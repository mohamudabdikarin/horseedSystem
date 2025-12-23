import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true, // e.g., "Anatomy & physiology"
  },
  code: {
    type: String,
    uppercase: true,
    trim: true, // e.g., "CDC"
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true,
  },
});

const Course = mongoose.model('Course', courseSchema);
export default Course;