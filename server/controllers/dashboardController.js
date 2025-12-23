import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Grade from '../models/Grade.js';

// Helper function to define grade buckets
const getGradeCategory = (mark) => {
  if (mark >= 90) return 'A (90-100)';
  if (mark >= 80) return 'B (80-89)';
  if (mark >= 70) return 'C (70-79)';
  if (mark >= 60) return 'D (60-69)';
  if (mark >= 50) return 'E (50-59)';
  return 'F (<50)';
};

/**
 * @desc    Get all aggregated stats for the admin dashboard
 * @route   GET /api/dashboard/stats
 * @access  Private (Admin)
 */
const getDashboardStats = async (req, res) => {
  try {
    // 1. Fetch all data in parallel
    const [
      students,
      departments,
      courses,
      grades
    ] = await Promise.all([
      Student.find({}),
      Department.countDocuments(),
      Course.countDocuments(),
      Grade.find({})
    ]);

    // 2. Process Student Stats & Breakdown
    let activeStudents = 0;
    let graduatedStudents = 0;
    let withdrawnStudents = 0;

    students.forEach(student => {
      if (student.status === 'Active') activeStudents++;
      else if (student.status === 'Graduated') graduatedStudents++;
      else if (student.status === 'Withdrawn') withdrawnStudents++;
    });

    const studentStatusBreakdown = [
      { name: 'Active', value: activeStudents },
      { name: 'Graduated', value: graduatedStudents },
      { name: 'Withdrawn', value: withdrawnStudents },
    ];

    // 3. Process Grade Distribution
    const gradeCounts = {
      'A (90-100)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'E (50-59)': 0,
      'F (<50)': 0,
    };

    grades.forEach(grade => {
      const category = getGradeCategory(grade.mark);
      gradeCounts[category]++;
    });

    const gradeDistribution = Object.keys(gradeCounts).map(key => ({
      name: key,
      count: gradeCounts[key],
    }));

    // 4. Assemble Final Stats Object
    const stats = {
      totalStudents: students.length,
      graduatedStudents: graduatedStudents,
      totalDepartments: departments,
      totalCourses: courses,
      studentStatusBreakdown: studentStatusBreakdown,
      gradeDistribution: gradeDistribution,
    };

    res.json(stats);

  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { getDashboardStats };