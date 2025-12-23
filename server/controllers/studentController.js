import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Grade from '../models/Grade.js';
import User from '../models/User.js';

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
  return String(nextIdNumber).padStart(4, '0');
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
  const { name, batch, departmentId, email, phone, gender, address } = req.body;

  if (!name || !batch || !departmentId) {
    return res.status(400).json({ message: 'Please provide all required student fields' });
  }

  if (!gender) {
    return res.status(400).json({ message: 'Gender is required' });
  }

  try {
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check if email is already used by an admin
    if (email) {
      const adminExists = await User.findOne({ email });
      if (adminExists) {
        return res.status(400).json({ message: 'This email is already registered to an admin user' });
      }
      
      const studentExists = await Student.findOne({ email });
      if (studentExists) {
        return res.status(400).json({ message: 'This email is already registered to another student' });
      }
    }

    // Auto-generate student ID
    const studentId = await generateNextStudentId();

    // Auto-generate 4-digit password
    const plainPassword = Math.floor(1000 + Math.random() * 9000).toString();
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash(plainPassword, 10);

    const student = await Student.create({
      studentId,
      name,
      batch,
      department: departmentId,
      email: email || undefined,
      phone: phone || undefined,
      gender,
      address: address || undefined,
      password: hashedPassword,
    });

    // Return student with generated password
    const studentResponse = student.toObject();
    studentResponse.generatedPassword = plainPassword;

    res.status(201).json(studentResponse);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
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
    if (!student) {
      return res.status(404).json({ message: 'User not found' });
    }

    const oldStatus = student.status;
    const newStatus = req.body.status || student.status;

    // --- Validation: Cannot graduate without grades ---
    if (newStatus === 'Graduated' && oldStatus !== 'Graduated') {
      const gradeCount = await Grade.countDocuments({ student: student._id });
      if (gradeCount === 0) {
        return res.status(400).json({ 
          message: 'Cannot graduate student without any grades. Please add grades first.' 
        });
      }
    }
    // ----------------------------

    // --- Certificate Code Management Logic ---
    // 1. If student is being set to 'Graduated' AND they don't have a code, assign one
    if (newStatus === 'Graduated' && !student.certificateCode) {
      student.certificateCode = await generateNextCertificateCode();
    }
    
    // 2. If student status is changing FROM 'Graduated' TO 'Active' or 'Withdrawn', remove certificate code
    if (oldStatus === 'Graduated' && (newStatus === 'Active' || newStatus === 'Withdrawn')) {
      student.certificateCode = null;
      student.graduationDate = null; // Also clear graduation date
    }
    // ----------------------------

    // Update all other fields from the request
    if (req.body.studentId !== undefined) {
      student.studentId = req.body.studentId;
    }
    if (req.body.name !== undefined) {
      student.name = req.body.name;
    }
    if (req.body.batch !== undefined) {
      student.batch = req.body.batch;
    }
    if (req.body.departmentId !== undefined) {
      student.department = req.body.departmentId;
    }
    if (req.body.email !== undefined) {
      const newEmail = req.body.email || null;
      
      // Check if email is being changed and if it conflicts
      if (newEmail && newEmail !== student.email) {
        const adminExists = await User.findOne({ email: newEmail });
        if (adminExists) {
          return res.status(400).json({ message: 'This email is already registered to an admin user' });
        }
        
        const studentExists = await Student.findOne({ email: newEmail, _id: { $ne: student._id } });
        if (studentExists) {
          return res.status(400).json({ message: 'This email is already registered to another student' });
        }
      }
      
      student.email = newEmail;
    }
    if (req.body.phone !== undefined) {
      student.phone = req.body.phone || null;
    }
    if (req.body.gender !== undefined) {
      student.gender = req.body.gender || null;
    }
    if (req.body.address !== undefined) {
      student.address = req.body.address || null;
    }
    
    // Only update graduation date if status is Graduated
    if (newStatus === 'Graduated' && req.body.graduationDate !== undefined) {
      student.graduationDate = req.body.graduationDate || null;
    }
    
    // Update status last
    student.status = newStatus;
    
    const updatedStudent = await student.save();
    res.json(updatedStudent);
    
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'That Student ID is already taken.' });
    }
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

// --- Generate New Student Password (Admin only) ---
const setStudentPassword = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Generate new 4-digit password
    const plainPassword = Math.floor(1000 + Math.random() * 9000).toString();
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash(plainPassword, 10);
    
    student.password = hashedPassword;
    await student.save();

    res.status(200).json({ message: 'New password generated successfully', password: plainPassword });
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
  generateNextCertificateCode,
  setStudentPassword
};