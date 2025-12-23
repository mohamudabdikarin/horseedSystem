import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // e.g., "Health Science"
    trim: true,
  },
  diplomaName: {
    type: String,
    required: true, // e.g., "Diploma of Health"
  },
  academicOfficer: {
    type: String,
    required: true, // e.g., "ENG Mohamed Hussein Nor"
  },
  dean: {
    type: String,
    required: true, // e.g., "NUR MUSE MOHAMED (DR NURADIN)"
  },
});

const Department = mongoose.model('Department', departmentSchema);
export default Department;