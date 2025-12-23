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

// @desc    Update a grade
// @route   PUT /api/grades/:gradeId
// @access  Private (Admin)
const updateGrade = async (req, res) => {
  const { mark } = req.body;

  if (mark === undefined) {
    return res.status(400).json({ message: 'Please provide a mark' });
  }

  try {
    const grade = await Grade.findById(req.params.gradeId);
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    grade.mark = Number(mark);
    const updatedGrade = await grade.save();

    res.json(updatedGrade);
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

// @desc    Bulk import grades from CSV/Excel
// @route   POST /api/grades/bulk-import
// @access  Private (Admin)
const bulkImportGrades = async (req, res) => {
  try {
    const { grades } = req.body; // Array of { studentId, courseCode, mark }

    if (!grades || !Array.isArray(grades) || grades.length === 0) {
      return res.status(400).json({ message: 'Please provide an array of grades' });
    }

    const results = {
      success: [],
      errors: [],
      skipped: []
    };

    for (let i = 0; i < grades.length; i++) {
      const { studentId, courseCode, mark } = grades[i];
      const rowNumber = i + 2; // +2 because row 1 is header and arrays are 0-indexed

      // Validate required fields
      if (!studentId || !courseCode || mark === undefined || mark === null || mark === '') {
        results.errors.push({
          row: rowNumber,
          studentId,
          courseCode,
          error: 'Missing required fields (studentId, courseCode, or mark)'
        });
        continue;
      }

      // Validate mark range
      const numericMark = Number(mark);
      if (isNaN(numericMark) || numericMark < 0 || numericMark > 100) {
        results.errors.push({
          row: rowNumber,
          studentId,
          courseCode,
          error: 'Mark must be a number between 0 and 100'
        });
        continue;
      }

      try {
        // Find student by studentId (not MongoDB _id)
        const student = await Student.findOne({ studentId: studentId.toString().trim() });
        if (!student) {
          results.errors.push({
            row: rowNumber,
            studentId,
            courseCode,
            error: 'Student not found'
          });
          continue;
        }

        // Find course by code
        const course = await Course.findOne({ code: courseCode.toString().trim() });
        if (!course) {
          results.errors.push({
            row: rowNumber,
            studentId,
            courseCode,
            error: 'Course not found'
          });
          continue;
        }

        // Check if grade already exists
        const existingGrade = await Grade.findOne({ 
          student: student._id, 
          course: course._id 
        });

        if (existingGrade) {
          // Update existing grade
          existingGrade.mark = numericMark;
          await existingGrade.save();
          results.skipped.push({
            row: rowNumber,
            studentId,
            courseCode,
            message: `Grade updated from ${existingGrade.mark} to ${numericMark}`
          });
        } else {
          // Create new grade
          await Grade.create({
            student: student._id,
            course: course._id,
            mark: numericMark
          });
          results.success.push({
            row: rowNumber,
            studentId,
            courseCode,
            mark: numericMark
          });
        }
      } catch (error) {
        results.errors.push({
          row: rowNumber,
          studentId,
          courseCode,
          error: error.message
        });
      }
    }

    res.status(200).json({
      message: 'Bulk import completed',
      summary: {
        total: grades.length,
        successful: results.success.length,
        updated: results.skipped.length,
        failed: results.errors.length
      },
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { addGrade, getGradesForStudent, updateGrade, deleteGrade, bulkImportGrades };