import Grade from '../models/Grade.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';

// @desc    Add a grade to a student
// @route   POST /api/grades
// @access  Private (Admin)
const addGrade = async (req, res) => {
  const { studentId, courseId, mark } = req.body; // We get studentId from body

  if (!studentId || !courseId || mark === undefined) {
    return res.status(400).json({ message: 'Please provide studentId, courseId, and mark' });
  }

  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if a grade for this course already exists for this student
    const gradeExists = await Grade.findOne({ student: studentId, course: courseId });
    if (gradeExists) {
      return res.status(400).json({ message: 'Grade for this course already exists' });
    }

    const grade = await Grade.create({
      student: studentId,
      course: courseId,
      mark: Number(mark),
    });

    res.status(201).json(grade);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all grades for a specific student
// @route   GET /api/grades/:studentId
// @access  Private (Admin)
const getGradesForStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const grades = await Grade.find({ student: req.params.studentId })
      .populate('course', 'name code') // Populate course name and code
      .sort({ 'course.name': 1 }); // Sort by course name

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a specific grade entry
// @route   DELETE /api/grades/:gradeId
// @access  Private (Admin)
const deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.gradeId);
    if (grade) {
      await Grade.deleteOne({ _id: req.params.gradeId });
      res.json({ message: 'Grade removed successfully' });
    } else {
      res.status(404).json({ message: 'Grade not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { addGrade, getGradesForStudent, deleteGrade };