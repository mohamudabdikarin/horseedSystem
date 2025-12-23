import express from 'express';
import { registerUser, loginUser, unifiedLogin } from '../controllers/authController.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', registerUser);

// POST /api/auth/login (legacy admin login)
router.post('/login', loginUser);

// POST /api/auth/unified-login (new unified login for both admin and student)
router.post('/unified-login', unifiedLogin);

export default router;