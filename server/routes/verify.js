import express from 'express';
import {
  checkStudentExists,
  generateCertificate
} from '../controllers/verifyController.js';
import { generateTranscriptFromExcel, generateSimpleTranscript } from '../controllers/transcriptController.js';

const router = express.Router();

// 1. PING route to check if a code is valid
// GET /api/verify/:code
router.get('/:code', checkStudentExists);

// 2. Generate the Certificate PDF
// GET /api/verify/certificate/:code
router.get('/certificate/:code', generateCertificate);

// 3. Generate the Transcript
// Use Puppeteer-based HTML template by default, simple PDF if format=simple
router.get('/transcript/:code', (req, res, next) => {
  if (req.query.format === 'simple') {
    return generateSimpleTranscript(req, res, next);
  }
  // Default to the improved Puppeteer-based transcript generation
  return generateTranscriptFromExcel(req, res, next);
});

export default router;