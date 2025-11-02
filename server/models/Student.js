import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      index: true, // Make searching by ID fast
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      uppercase: true,
      trim: true, // e.g., "ABDIHAKIM DAHIR MOHAMUD"
    },
    batch: {
      type: String,
      required: true, // e.g., "Six"
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    certificateCode: {
      type: String,
      unique: true,
      sparse: true, // This allows many students to have 'null'
      index: true,  // Makes searching by this code fast
    },
    status: {
      type: String,
      enum: ['Active', 'Graduated', 'Withdrawn'],
      default: 'Active',
    },
    graduationDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
export default Student;