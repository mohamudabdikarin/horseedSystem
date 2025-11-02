import express from 'express';
import {
  checkStudentExists,
  generateCertificate,
  generateTranscript
} from '../controllers/verifyController.js';

const router = express.Router();

// 1. PING route to check if a code is valid
// GET /api/verify/:code
router.get('/:code', checkStudentExists);

// 2. Generate the Certificate PDF
// GET /api/verify/certificate/:code
router.get('/certificate/:code', generateCertificate);

// 3. Generate the Transcript PDF
// GET /api/verify/transcript/:code
router.get('/transcript/:code', generateTranscript);

export default router;