import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Grade from '../models/Grade.js';

// --- Helper function for auto-incrementing Student ID ---
const generateNextStudentId = async () => {
  const lastStudent = await Student.findOne().sort({ studentId: -1 });
  let nextIdNumber = 1;
  if (lastStudent && lastStudent.studentId) {
    const lastIdNumber = parseInt(lastStudent.studentId, 10);
    if (!isNaN(lastIdNumber)) {
      nextIdNumber = lastIdNumber + 1;
    }
  }
  return String(nextIdNumber).padStart(5, '0');
};

// --- NEW Helper function for auto-incrementing Certificate Code ---
const generateNextCertificateCode = async () => {
  // We find the last student who has a certificateCode
  const lastGraduatedStudent = await Student.findOne({ certificateCode: { $ne: null } })
    .sort({ certificateCode: -1 });
    
  let nextCodeNumber = 900; // You can set your starting number (e.g., 0900)

  if (lastGraduatedStudent && lastGraduatedStudent.certificateCode) {
    const lastCodeNumber = parseInt(lastGraduatedStudent.certificateCode, 10);
    if (!isNaN(lastCodeNumber)) {
      nextCodeNumber = lastCodeNumber + 1;
    }
  }
  return String(nextCodeNumber).padStart(4, '0'); // e.g., "0901"
};
const createStudent = async (req, res) => {
  const { studentId, name, batch, departmentId } = req.body;

  if (!studentId || !name || !batch || !departmentId) {
    return res.status(400).json({ message: 'Please provide all required student fields' });
  }

  try {
    const studentExists = await Student.findOne({ studentId });
    if (studentExists) {
      return res.status(400).json({ message: 'Student with this ID already exists' });
    }

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const student = await Student.create({
      studentId,
      name,
      batch,
      department: departmentId,
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin)
const getStudents = async (req, res) => {
  try {
    const students = await Student.find({})
      .populate('department', 'name')
      .sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get a single student by their MONGODB ID
// @route   GET /api/students/:id
// @access  Private (Admin)
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('department');
    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a student's record
// @route   PUT /api/students/:id
// @access  Private (Admin)
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      student.studentId = req.body.studentId || student.studentId;
      student.name = req.body.name || student.name;
      student.batch = req.body.batch || student.batch;
      student.status = req.body.status || student.status;
      student.graduationDate = req.body.graduationDate || student.graduationDate;

      if (req.body.departmentId) {
        const department = await Department.findById(req.body.departmentId);
        if (!department) {
          return res.status(404).json({ message: 'Department not found' });
        }
        student.department = req.body.departmentId;
      }

      const updatedStudent = await student.save();
      res.json(updatedStudent);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a student (and all their grades)
// @route   DELETE /api/students/:id
// @access  Private (Admin)
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      // First, delete all grades associated with this student
      await Grade.deleteMany({ student: student._id });
      // Then, delete the student
      await Student.deleteOne({ _id: student._id });
      res.json({ message: 'Student and all associated grades removed' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  generateNextStudentId,
  generateNextCertificateCode
};