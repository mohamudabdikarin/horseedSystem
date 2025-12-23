import Department from '../models/Department.js';
import Student from '../models/Student.js';
// @desc    Create a new department
// @route   POST /api/departments
// @access  Private (Admin)
const createDepartment = async (req, res) => {
  const { name, diplomaName, academicOfficer, dean } = req.body;

  if (!name || !diplomaName || !academicOfficer || !dean) {
    return res.status(400).json({ message: 'Please provide all department fields' });
  }

  try {
    const departmentExists = await Department.findOne({ name });
    if (departmentExists) {
      return res.status(400).json({ message: 'Department with this name already exists' });
    }

    const department = await Department.create({
      name,
      diplomaName,
      academicOfficer,
      dean,
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private (Admin)
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({});
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get a single department by ID
// @route   GET /api/departments/:id
// @access  Private (Admin)
const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (department) {
      res.json(department);
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Private (Admin)
const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (department) {
      department.name = req.body.name || department.name;
      department.diplomaName = req.body.diplomaName || department.diplomaName;
      department.academicOfficer = req.body.academicOfficer || department.academicOfficer;
      department.dean = req.body.dean || department.dean;

      const updatedDepartment = await department.save();
      res.json(updatedDepartment);
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id;

    // Safety Check: See if any students are enrolled in this department
    const studentCount = await Student.countDocuments({ department: departmentId });
    if (studentCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete. ${studentCount} student(s) are assigned to this department. Please reassign them first.` 
      });
    }

    // No students, safe to delete
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    await Department.deleteOne({ _id: departmentId });
    res.json({ message: 'Department deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


export {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
};