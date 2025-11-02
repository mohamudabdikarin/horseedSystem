import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';

// --- Route Imports ---
import authRoutes from './routes/auth.js';
import verifyRoutes from './routes/verify.js';
import departmentRoutes from './routes/department.js';
import courseRoutes from './routes/course.js';
import studentRoutes from './routes/student.js';
import gradeRoutes from './routes/grade.js';
import adminRoutes from './routes/admin.js';
import dashboardRoutes from './routes/dashboard.js';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// --- Database Connection ---
const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

connectDB();

// --- Middlewares ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// --- API Routes ---
app.get('/', (req, res) => {
  res.send('SIS API is running...');
});


// Private Routes
app.use('/api/users', userRoutes);

// Public Routes
app.use('/api/auth', authRoutes);
app.use('/api/verify', verifyRoutes);

// Admin (Protected) Routes
app.use('/api/departments', departmentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes); 
app.use('/api/grades', gradeRoutes);   
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);
import userRoutes from './routes/user.js';

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});