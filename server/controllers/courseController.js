import Course from '../models/Course.js';
import Department from '../models/Department.js';

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Admin)
const createCourse = async (req, res) => {
  const { name, code, departmentId } = req.body;

  if (!name || !code || !departmentId) {
    return res.status(400).json({ message: 'Please provide name, code, and departmentId' });
  }

  try {
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const course = await Course.create({
      name,
      code,
      department: departmentId,
    });

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all courses (optionally filtered by department)
// @route   GET /api/courses
// @route   GET /api/courses?departmentId=...
// @access  Private (Admin)
const getCourses = async (req, res) => {
  try {
    const filter = {};
    if (req.query.departmentId) {
      filter.department = req.query.departmentId;
    }

    const courses = await Course.find(filter).populate('department', 'name');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Admin)
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (course) {
      course.name = req.body.name || course.name;
      course.code = req.body.code || course.code;
      if (req.body.departmentId) {
        course.department = req.body.departmentId;
      }

      const updatedCourse = await course.save();
      res.json(updatedCourse);
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Admin)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (course) {
      // Check if any grades are associated with this course before deleting
      const Grade = (await import('../models/Grade.js')).default;
      const associatedGrades = await Grade.countDocuments({ course: req.params.id });
      
      if (associatedGrades > 0) {
        return res.status(400).json({ 
          message: `Cannot delete course. ${associatedGrades} grade(s) are associated with this course.` 
        });
      }
      
      await Course.deleteOne({ _id: req.params.id });
      res.json({ message: 'Course removed' });
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { createCourse, getCourses, updateCourse, deleteCourse };