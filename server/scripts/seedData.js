import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Grade from '../models/Grade.js';
import Attendance from '../models/Attendance.js';

dotenv.config();

// Somali Names - Expanded for 100+ students
const somaliMaleNames = [
  'Abdirahman Mohamed Hassan', 'Ahmed Ali Yusuf', 'Mohamed Abdi Omar', 'Hassan Ibrahim Ahmed',
  'Omar Farah Mohamed', 'Abdullahi Hassan Ali', 'Ibrahim Mohamed Abdi', 'Yusuf Ahmed Hassan',
  'Ali Omar Ibrahim', 'Farah Mohamed Ahmed', 'Abdikarim Hassan Omar', 'Mohamud Ali Hassan',
  'Abdiwahab Mohamed Ali', 'Hussein Ahmed Omar', 'Ismail Hassan Mohamed', 'Abdifatah Ali Ahmed',
  'Bashir Mohamed Hassan', 'Dahir Ahmed Ali', 'Elmi Hassan Mohamed', 'Farhan Ali Omar',
  'Abdiaziz Mohamed Hassan', 'Abdisalam Ali Ahmed', 'Abshir Hassan Omar', 'Adan Mohamed Ali',
  'Awil Ahmed Hassan', 'Bile Hassan Mohamed', 'Cabdi Ali Omar', 'Daud Mohamed Ahmed',
  'Faisal Hassan Ali', 'Guled Ahmed Mohamed', 'Hamza Ali Hassan', 'Idris Mohamed Omar',
  'Jama Hassan Ahmed', 'Khalid Ali Mohamed', 'Liban Hassan Ali', 'Mahad Mohamed Hassan',
  'Nur Ahmed Ali', 'Osman Hassan Mohamed', 'Qasim Ali Ahmed', 'Rashid Mohamed Hassan',
  'Said Hassan Ali', 'Talib Ahmed Mohamed', 'Umar Ali Hassan', 'Warsame Mohamed Ahmed',
  'Xasan Ali Omar', 'Yasin Hassan Mohamed', 'Zakaria Ahmed Ali', 'Abdihakim Mohamed Hassan',
  'Abdimalik Ali Ahmed', 'Abdinasir Hassan Omar', 'Abdirashid Mohamed Ali', 'Abdisamad Ahmed Hassan',
  'Abdiwali Hassan Mohamed', 'Abshir Ali Ahmed', 'Abukar Mohamed Hassan', 'Aidarus Hassan Ali',
  'Bashir Ahmed Mohamed', 'Cabdiraxman Ali Hassan', 'Dahir Mohamed Ahmed', 'Faarax Hassan Ali',
  'Geedi Ahmed Mohamed', 'Hanad Ali Hassan', 'Ilyas Mohamed Ahmed', 'Jamal Hassan Ali',
  'Khadar Ahmed Mohamed', 'Liiban Ali Hassan', 'Maxamed Hassan Ahmed', 'Nuur Mohamed Ali'
];

const somaliFemaleNames = [
  'Amina Mohamed Hassan', 'Fatima Ahmed Ali', 'Halima Hassan Omar', 'Khadija Mohamed Ahmed',
  'Maryan Ali Hassan', 'Nasra Hassan Mohamed', 'Sahra Ahmed Ali', 'Zamzam Mohamed Hassan',
  'Ayan Ali Omar', 'Hodan Hassan Ahmed', 'Ifrah Mohamed Ali', 'Jamila Ahmed Hassan',
  'Ladan Hassan Mohamed', 'Muna Ali Ahmed', 'Naima Mohamed Hassan', 'Rahma Ahmed Ali',
  'Sagal Hassan Omar', 'Ubah Mohamed Ahmed', 'Warsan Ali Hassan', 'Yasmin Hassan Mohamed',
  'Asli Ahmed Hassan', 'Bisharo Mohamed Ali', 'Caasha Hassan Ahmed', 'Dahabo Ali Mohamed',
  'Ebyan Hassan Ali', 'Fowsiya Ahmed Mohamed', 'Gacalo Ali Hassan', 'Hawa Mohamed Ahmed',
  'Ikran Hassan Ali', 'Jamilah Ahmed Mohamed', 'Kaltun Ali Hassan', 'Luul Mohamed Ahmed',
  'Maryam Hassan Ali', 'Nimo Ahmed Mohamed', 'Asha Ali Hassan', 'Qali Mohamed Ahmed',
  'Roda Hassan Ali', 'Suad Ahmed Mohamed', 'Timiro Ali Hassan', 'Ubax Mohamed Ahmed',
  'Warda Hassan Ali', 'Xalimo Ahmed Mohamed', 'Yurub Ali Hassan', 'Zahra Mohamed Ahmed',
  'Amran Hassan Ali', 'Batulo Ahmed Mohamed', 'Canab Ali Hassan', 'Deeqa Mohamed Ahmed',
  'Fadumo Hassan Ali', 'Guleed Ahmed Mohamed', 'Habiba Ali Hassan', 'Idil Mohamed Ahmed',
  'Jawahir Hassan Ali', 'Khadra Ahmed Mohamed', 'Layla Ali Hassan', 'Muslima Mohamed Ahmed',
  'Nadifa Hassan Ali', 'Ardo Ahmed Mohamed', 'Qamar Ali Hassan', 'Ruqiya Mohamed Ahmed',
  'Shukri Hassan Ali', 'Tahliil Ahmed Mohamed', 'Waris Ali Hassan', 'Xaawa Mohamed Ahmed'
];

// Departments Data
const departmentsData = [
  {
    name: 'Health Science',
    diplomaName: 'Diploma of Health Science',
    academicOfficer: 'Dr. Abdirahman Mohamed Hassan',
    dean: 'Prof. Fatima Ahmed Ali'
  },
  {
    name: 'Computer Science',
    diplomaName: 'Diploma of Computer Science',
    academicOfficer: 'Eng. Ahmed Ali Yusuf',
    dean: 'Dr. Halima Hassan Omar'
  },
  {
    name: 'Business Administration',
    diplomaName: 'Diploma of Business Administration',
    academicOfficer: 'Mr. Mohamed Abdi Omar',
    dean: 'Dr. Khadija Mohamed Ahmed'
  },
  {
    name: 'Education',
    diplomaName: 'Diploma of Education',
    academicOfficer: 'Ms. Maryan Ali Hassan',
    dean: 'Prof. Hassan Ibrahim Ahmed'
  }
];

// Courses Data by Department
const coursesData = {
  'Health Science': [
    { code: 'HSC101', name: 'Introduction to Health Science' },
    { code: 'HSC115', name: 'Human Nutrition Basics' },
    { code: 'HSC122', name: 'Anatomy and Physiology I' },
    { code: 'HSC124', name: 'Community Health' },
    { code: 'HSC201', name: 'Medical Terminology' },
    { code: 'HSC215', name: 'Public Health Principles' }
  ],
  'Computer Science': [
    { code: 'CSC101', name: 'Introduction to Computer Science' },
    { code: 'CSC110', name: 'Programming I' },
    { code: 'CSC120', name: 'Data Structures' },
    { code: 'CSC130', name: 'Computer Architecture' },
    { code: 'CSC225', name: 'Operating Systems' },
    { code: 'CSC240', name: 'Database Management Systems' }
  ],
  'Business Administration': [
    { code: 'BUS101', name: 'Introduction to Business' },
    { code: 'BUS110', name: 'Principles of Management' },
    { code: 'BUS120', name: 'Financial Accounting' },
    { code: 'BUS130', name: 'Marketing Fundamentals' },
    { code: 'BUS201', name: 'Business Law' },
    { code: 'BUS210', name: 'Human Resource Management' }
  ],
  'Education': [
    { code: 'EDU101', name: 'Introduction to Education' },
    { code: 'EDU110', name: 'Educational Psychology' },
    { code: 'EDU120', name: 'Curriculum Development' },
    { code: 'EDU130', name: 'Teaching Methods' },
    { code: 'EDU201', name: 'Classroom Management' },
    { code: 'EDU210', name: 'Assessment and Evaluation' }
  ]
};

// Batches
const batches = ['01', '02', '03', '04', '05', '06'];

// Addresses in Mogadishu
const addresses = [
  'Hodan District, Mogadishu',
  'Wadajir District, Mogadishu',
  'Hamar Weyne, Mogadishu',
  'Hamar Jajab, Mogadishu',
  'Karan District, Mogadishu',
  'Dharkenley District, Mogadishu',
  'Shangani District, Mogadishu',
  'Bondhere District, Mogadishu',
  'Waberi District, Mogadishu',
  'Abdiaziz District, Mogadishu'
];

// Email domains
const emailDomains = ['@gmail.com', '@yahoo.com', '@outlook.com', '@horseedacademy.edu'];

// Phone number generator (Somali format)
const generatePhone = () => {
  const prefixes = ['061', '062', '063', '065', '066', '067', '068', '069'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const number = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefix}${number}`;
};

// Email generator
const generateEmail = (name) => {
  const nameParts = name.toLowerCase().split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts[nameParts.length - 1];
  const domain = emailDomains[Math.floor(Math.random() * emailDomains.length)];
  return `${firstName}.${lastName}${domain}`;
};

// Random grade generator (realistic distribution)
const generateGrade = () => {
  const rand = Math.random();
  if (rand < 0.15) return Math.floor(Math.random() * 10) + 90; // 15% A (90-100)
  if (rand < 0.35) return Math.floor(Math.random() * 10) + 80; // 20% B (80-89)
  if (rand < 0.65) return Math.floor(Math.random() * 10) + 70; // 30% C (70-79)
  if (rand < 0.85) return Math.floor(Math.random() * 10) + 60; // 20% D (60-69)
  return Math.floor(Math.random() * 10) + 50; // 15% F (50-59)
};

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Student.deleteMany({});
    await Department.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
    await Attendance.deleteMany({});
    console.log('🗑️  Cleared existing data');
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    throw error;
  }
};

// Seed Admin Users
const seedAdmins = async () => {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const admins = [
      {
        email: 'admin@horseedacademy.edu',
        password: hashedPassword,
        role: 'SuperAdmin'
      },
      {
        email: 'registrar@horseedacademy.edu',
        password: hashedPassword,
        role: 'Admin'
      },
      {
        email: 'academic@horseedacademy.edu',
        password: hashedPassword,
        role: 'Admin'
      },
      {
        email: 'attendance@horseedacademy.edu',
        password: hashedPassword,
        role: 'AttendanceManager'
      }
    ];

    await User.insertMany(admins);
    console.log('👤 Created admin users');
    console.log('   📧 admin@horseedacademy.edu / admin123 (SuperAdmin)');
    console.log('   📧 registrar@horseedacademy.edu / admin123 (Admin)');
    console.log('   📧 academic@horseedacademy.edu / admin123 (Admin)');
    console.log('   📧 attendance@horseedacademy.edu / admin123 (AttendanceManager)');
  } catch (error) {
    console.error('❌ Error seeding admins:', error);
    throw error;
  }
};

// Seed Departments
const seedDepartments = async () => {
  try {
    const departments = await Department.insertMany(departmentsData);
    console.log(`🏢 Created ${departments.length} departments`);
    return departments;
  } catch (error) {
    console.error('❌ Error seeding departments:', error);
    throw error;
  }
};

// Seed Courses
const seedCourses = async (departments) => {
  try {
    const courses = [];
    
    for (const dept of departments) {
      const deptCourses = coursesData[dept.name];
      if (deptCourses) {
        for (const course of deptCourses) {
          courses.push({
            ...course,
            department: dept._id
          });
        }
      }
    }

    const createdCourses = await Course.insertMany(courses);
    console.log(`📚 Created ${createdCourses.length} courses`);
    return createdCourses;
  } catch (error) {
    console.error('❌ Error seeding courses:', error);
    throw error;
  }
};

// Seed Students - Generate 120+ students
const seedStudents = async (departments) => {
  try {
    const students = [];
    const hashedPassword = await bcrypt.hash('1234', 10); // Default for seed data only
    
    // Combine male and female names
    const allNames = [...somaliMaleNames, ...somaliFemaleNames];
    
    // Generate additional names by combining existing ones for 120+ students
    const extendedNames = [...allNames];
    
    // Create variations by mixing first and last names
    for (let i = 0; i < 30; i++) {
      const maleFirstNames = somaliMaleNames.map(name => name.split(' ')[0]);
      const femaleFirstNames = somaliFemaleNames.map(name => name.split(' ')[0]);
      const lastNames = ['Hassan Ali', 'Mohamed Ahmed', 'Ahmed Hassan', 'Ali Mohamed', 'Omar Hassan', 'Ibrahim Ali'];
      
      const randomMaleFirst = maleFirstNames[Math.floor(Math.random() * maleFirstNames.length)];
      const randomFemaleFirst = femaleFirstNames[Math.floor(Math.random() * femaleFirstNames.length)];
      const randomLast = lastNames[Math.floor(Math.random() * lastNames.length)];
      
      extendedNames.push(`${randomMaleFirst} ${randomLast}`);
      extendedNames.push(`${randomFemaleFirst} ${randomLast}`);
    }
    
    // Shuffle names
    const shuffledNames = extendedNames.sort(() => Math.random() - 0.5);
    
    let studentIdCounter = 1;
    
    // Generate 120 students
    for (let i = 0; i < 120; i++) {
      const name = shuffledNames[i % shuffledNames.length];
      const isMale = somaliMaleNames.some(maleName => name.includes(maleName.split(' ')[0])) || 
                     name.includes('Ahmed') || name.includes('Mohamed') || name.includes('Hassan') || 
                     name.includes('Ali') || name.includes('Omar') || name.includes('Ibrahim');
      
      // More balanced gender distribution
      const actualGender = i % 2 === 0 ? 'Male' : 'Female';
      
      const department = departments[i % departments.length];
      const batch = batches[Math.floor(i / 20) % batches.length];
      
      // Determine status (70% Active, 25% Graduated, 5% Withdrawn)
      let status = 'Active';
      const statusRand = Math.random();
      if (statusRand < 0.25) status = 'Graduated';
      else if (statusRand < 0.30) status = 'Withdrawn';
      
      const student = {
        studentId: String(studentIdCounter).padStart(4, '0'),
        name: name.toUpperCase(),
        batch,
        department: department._id,
        email: generateEmail(name),
        phone: generatePhone(),
        gender: actualGender,
        address: addresses[Math.floor(Math.random() * addresses.length)],
        status,
        password: hashedPassword
      };
      
      // Add graduation date for graduated students
      if (status === 'Graduated') {
        const year = 2023 + Math.floor(Math.random() * 2); // 2023 or 2024
        const month = Math.floor(Math.random() * 12);
        student.graduationDate = new Date(year, month, 15);
      }
      
      students.push(student);
      studentIdCounter++;
    }

    const createdStudents = await Student.insertMany(students);
    console.log(`👨‍🎓 Created ${createdStudents.length} students`);
    console.log(`   👨 Male students: ${createdStudents.filter(s => s.gender === 'Male').length}`);
    console.log(`   👩 Female students: ${createdStudents.filter(s => s.gender === 'Female').length}`);
    console.log(`   ✅ Active: ${createdStudents.filter(s => s.status === 'Active').length}`);
    console.log(`   🎓 Graduated: ${createdStudents.filter(s => s.status === 'Graduated').length}`);
    console.log(`   ⚠️  Withdrawn: ${createdStudents.filter(s => s.status === 'Withdrawn').length}`);
    console.log(`   🔑 Default password for all students: 1234`);
    
    return createdStudents;
  } catch (error) {
    console.error('❌ Error seeding students:', error);
    throw error;
  }
};

// Seed Grades
const seedGrades = async (students, courses) => {
  try {
    const grades = [];
    
    for (const student of students) {
      // Get courses for student's department
      const studentCourses = courses.filter(
        c => c.department.toString() === student.department.toString()
      );
      
      // Active students: 3-5 courses
      // Graduated students: all courses
      // Withdrawn students: 1-3 courses
      let numCourses;
      if (student.status === 'Graduated') {
        numCourses = studentCourses.length;
      } else if (student.status === 'Active') {
        numCourses = Math.floor(Math.random() * 3) + 3; // 3-5 courses
      } else {
        numCourses = Math.floor(Math.random() * 3) + 1; // 1-3 courses
      }
      
      // Shuffle courses and take the required number
      const shuffledCourses = studentCourses.sort(() => Math.random() - 0.5);
      const selectedCourses = shuffledCourses.slice(0, numCourses);
      
      for (const course of selectedCourses) {
        grades.push({
          student: student._id,
          course: course._id,
          mark: generateGrade()
        });
      }
    }

    const createdGrades = await Grade.insertMany(grades);
    console.log(`📊 Created ${createdGrades.length} grade records`);
    
    // Calculate statistics
    const avgGrade = createdGrades.reduce((sum, g) => sum + g.mark, 0) / createdGrades.length;
    const aGrades = createdGrades.filter(g => g.mark >= 90).length;
    const bGrades = createdGrades.filter(g => g.mark >= 80 && g.mark < 90).length;
    const cGrades = createdGrades.filter(g => g.mark >= 70 && g.mark < 80).length;
    const dGrades = createdGrades.filter(g => g.mark >= 60 && g.mark < 70).length;
    const fGrades = createdGrades.filter(g => g.mark < 60).length;
    
    console.log(`   📈 Average grade: ${avgGrade.toFixed(1)}%`);
    console.log(`   🅰️  A grades (90-100): ${aGrades}`);
    console.log(`   🅱️  B grades (80-89): ${bGrades}`);
    console.log(`   ©️  C grades (70-79): ${cGrades}`);
    console.log(`   🅳  D grades (60-69): ${dGrades}`);
    console.log(`   🅵  F grades (50-59): ${fGrades}`);
    
    return createdGrades;
  } catch (error) {
    console.error('❌ Error seeding grades:', error);
    throw error;
  }
};

// Assign certificate codes to graduated students
const assignCertificateCodes = async () => {
  try {
    const graduatedStudents = await Student.find({ status: 'Graduated' }).sort({ createdAt: 1 });
    
    let codeCounter = 900;
    for (const student of graduatedStudents) {
      student.certificateCode = String(codeCounter).padStart(4, '0');
      await student.save();
      codeCounter++;
    }
    
    console.log(`🎓 Assigned certificate codes to ${graduatedStudents.length} graduated students`);
  } catch (error) {
    console.error('❌ Error assigning certificate codes:', error);
    throw error;
  }
};

// Seed Attendance Records
const seedAttendance = async (students, admins) => {
  try {
    console.log('📅 Starting attendance seeding...');
    
    const attendanceRecords = [];
    const activeStudents = students.filter(s => s.status === 'Active');
    const adminUser = admins[0]; // Use first admin as the one marking attendance
    
    console.log(`   Found ${activeStudents.length} active students`);
    console.log(`   Using admin: ${adminUser.email}`);
    
    // Generate attendance for the last 30 days
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    console.log(`   Date range: ${thirtyDaysAgo.toDateString()} to ${today.toDateString()}`);
    
    let dayCount = 0;
    
    // Generate attendance for each day
    for (let date = new Date(thirtyDaysAgo); date <= today; date.setDate(date.getDate() + 1)) {
      // Skip weekends (Saturday = 6, Sunday = 0)
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      dayCount++;
      const currentDate = new Date(date);
      // Normalize to start of day
      currentDate.setHours(0, 0, 0, 0);
      
      for (const student of activeStudents) {
        // 85% attendance rate (realistic)
        const studentAttendanceRate = student.studentId.endsWith('1') || student.studentId.endsWith('2') ? 0.70 : 0.85;
        const actuallyPresent = Math.random() < studentAttendanceRate;
        
        const attendanceRecord = {
          student: student._id,
          date: new Date(currentDate), // Create new date object
          status: actuallyPresent ? 'present' : 'absent',
          markedBy: adminUser._id,
          markedAt: new Date(currentDate.getTime() + Math.random() * 8 * 60 * 60 * 1000), // Random time during the day
          notes: actuallyPresent ? '' : (Math.random() < 0.3 ? 'Sick' : Math.random() < 0.5 ? 'Family emergency' : '')
        };
        
        attendanceRecords.push(attendanceRecord);
      }
    }
    
    console.log(`   Generated ${attendanceRecords.length} attendance records for ${dayCount} weekdays`);
    
    if (attendanceRecords.length === 0) {
      console.log('   ⚠️  No attendance records to insert');
      return [];
    }
    
    // Insert in batches to avoid memory issues
    const batchSize = 1000;
    let insertedCount = 0;
    
    for (let i = 0; i < attendanceRecords.length; i += batchSize) {
      const batch = attendanceRecords.slice(i, i + batchSize);
      try {
        const result = await Attendance.insertMany(batch, { ordered: false }); // Continue on duplicates
        insertedCount += result.length;
        console.log(`   Inserted batch ${Math.floor(i/batchSize) + 1}: ${result.length} records`);
      } catch (error) {
        if (error.code === 11000) {
          // Duplicate key error - some records already exist
          console.log(`   Batch ${Math.floor(i/batchSize) + 1}: Some duplicates skipped`);
        } else {
          console.error(`   Batch ${Math.floor(i/batchSize) + 1} error:`, error.message);
        }
      }
    }
    
    console.log(`📅 Successfully inserted ${insertedCount} attendance records`);
    
    // Calculate attendance statistics
    const totalRecords = await Attendance.countDocuments();
    const presentRecords = await Attendance.countDocuments({ status: 'present' });
    const absentRecords = await Attendance.countDocuments({ status: 'absent' });
    const attendanceRate = totalRecords > 0 ? ((presentRecords / totalRecords) * 100).toFixed(1) : 0;
    
    console.log(`   ✅ Present: ${presentRecords} (${attendanceRate}%)`);
    console.log(`   ❌ Absent: ${absentRecords} (${(100 - attendanceRate).toFixed(1)}%)`);
    console.log(`   📊 Overall attendance rate: ${attendanceRate}%`);
    console.log(`   📆 Date range: Last 30 days (weekdays only)`);
    
    return await Attendance.find({}).limit(10); // Return sample for verification
  } catch (error) {
    console.error('❌ Error seeding attendance:', error);
    console.error('Error details:', error.message);
    throw error;
  }
};

// Main seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    await connectDB();
    await clearData();
    
    console.log('\n📝 Seeding data...\n');
    
    await seedAdmins();
    const admins = await User.find({}); // Get created admins for attendance marking
    const departments = await seedDepartments();
    const courses = await seedCourses(departments);
    const students = await seedStudents(departments);
    await seedGrades(students, courses);
    await assignCertificateCodes();
    await seedAttendance(students, admins);
    
    console.log('\n✅ Database seeding completed successfully!\n');
    console.log(`   � Admins:n ${admins.length}`);
    console.log(`   🏢 Departments: ${departments.length}`);
    console.log(`   📚 Courses: ${courses.length}`);
    console.log(`   �‍🎓i Students: ${students.length}`);
    console.log(`   📊 Grades: ${await Grade.countDocuments()}`);
    console.log(`   📅 Attendance Records: ${await Attendance.countDocuments()}`);
    
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@horseedacademy.edu / admin123');
    console.log('   Students: Use Student ID (e.g., 0001) / 1234');
    
    console.log('\n📈 System Statistics:');
    const activeStudents = await Student.countDocuments({ status: 'Active' });
    const graduatedStudents = await Student.countDocuments({ status: 'Graduated' });
    const withdrawnStudents = await Student.countDocuments({ status: 'Withdrawn' });
    const totalGrades = await Grade.countDocuments();
    const totalAttendance = await Attendance.countDocuments();
    const presentCount = await Attendance.countDocuments({ status: 'present' });
    const attendanceRate = totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) : 0;
    
    console.log(`   📊 Active Students: ${activeStudents}`);
    console.log(`   🎓 Graduated Students: ${graduatedStudents}`);
    console.log(`   ⚠️  Withdrawn Students: ${withdrawnStudents}`);
    console.log(`   📝 Total Grade Records: ${totalGrades}`);
    console.log(`   📅 Total Attendance Records: ${totalAttendance}`);
    console.log(`   ✅ Overall Attendance Rate: ${attendanceRate}%`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDatabase();
