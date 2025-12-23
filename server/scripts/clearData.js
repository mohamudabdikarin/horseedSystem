import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Grade from '../models/Grade.js';

dotenv.config();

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

// Clear all data
const clearAllData = async () => {
  try {
    console.log('🗑️  Starting database cleanup...\n');

    // Get counts before deletion
    const counts = {
      users: await User.countDocuments(),
      students: await Student.countDocuments(),
      departments: await Department.countDocuments(),
      courses: await Course.countDocuments(),
      grades: await Grade.countDocuments()
    };

    console.log('📊 Current database contents:');
    console.log(`   👤 Users: ${counts.users}`);
    console.log(`   👨‍🎓 Students: ${counts.students}`);
    console.log(`   🏢 Departments: ${counts.departments}`);
    console.log(`   📚 Courses: ${counts.courses}`);
    console.log(`   📊 Grades: ${counts.grades}`);
    console.log(`   📦 Total records: ${Object.values(counts).reduce((a, b) => a + b, 0)}\n`);

    // Delete all data
    await User.deleteMany({});
    console.log('✅ Cleared all users');
    
    await Student.deleteMany({});
    console.log('✅ Cleared all students');
    
    await Department.deleteMany({});
    console.log('✅ Cleared all departments');
    
    await Course.deleteMany({});
    console.log('✅ Cleared all courses');
    
    await Grade.deleteMany({});
    console.log('✅ Cleared all grades');

    console.log('\n🎉 Database cleared successfully!');
    console.log('📭 Database is now empty and ready for fresh data.\n');

    // Verify deletion
    const newCounts = {
      users: await User.countDocuments(),
      students: await Student.countDocuments(),
      departments: await Department.countDocuments(),
      courses: await Course.countDocuments(),
      grades: await Grade.countDocuments()
    };

    console.log('✅ Verification:');
    console.log(`   👤 Users: ${newCounts.users}`);
    console.log(`   👨‍🎓 Students: ${newCounts.students}`);
    console.log(`   🏢 Departments: ${newCounts.departments}`);
    console.log(`   📚 Courses: ${newCounts.courses}`);
    console.log(`   📊 Grades: ${newCounts.grades}`);
    console.log(`   📦 Total records: ${Object.values(newCounts).reduce((a, b) => a + b, 0)}\n`);

    if (Object.values(newCounts).every(count => count === 0)) {
      console.log('✅ All data successfully removed!');
    } else {
      console.log('⚠️  Warning: Some data may still exist');
    }

  } catch (error) {
    console.error('❌ Error clearing data:', error);
    throw error;
  }
};

// Main function
const main = async () => {
  try {
    await connectDB();
    await clearAllData();
    
    console.log('\n💡 Next steps:');
    console.log('   • Run "npm run seed" to populate with test data');
    console.log('   • Or start adding data manually through the admin portal\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Clear operation failed:', error);
    process.exit(1);
  }
};

// Run the script
main();
