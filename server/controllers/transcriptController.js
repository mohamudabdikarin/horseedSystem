import htmlPdf from 'html-pdf-node';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from '../models/Student.js';
import Grade from '../models/Grade.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const transcriptTemplatePath = path.join(__dirname, '..', 'templates', 'transcript.html');

// Cache the HTML template for better performance
let cachedHtmlTemplate = null;
let cachedHeaderImage = null;

// Optimized template loading with better caching
const loadTemplate = async () => {
  if (!cachedHtmlTemplate) {
    console.log('📄 Loading and caching HTML template...');
    try {
      cachedHtmlTemplate = await fs.readFile(transcriptTemplatePath, 'utf-8');
      
      // Also cache the header image
      const headerImagePath = path.join(__dirname, '..', 'templates', 'header.png');
      try {
        const headerImageBuffer = await fs.readFile(headerImagePath);
        cachedHeaderImage = `data:image/png;base64,${headerImageBuffer.toString('base64')}`;
        console.log('📸 Header image cached successfully');
      } catch (error) {
        console.warn('⚠️ Header image not found, using placeholder');
        cachedHeaderImage = null;
      }
    } catch (error) {
      console.error('❌ Failed to load HTML template:', error);
      throw new Error(`Template loading failed: ${error.message}`);
    }
  }
  return cachedHtmlTemplate;
};

// --- Helper Function: Grade Calculation ---
const getGradeLetter = (mark) => {
  if (mark >= 90) return 'A';
  if (mark >= 80) return 'B';
  if (mark >= 70) return 'C';
  if (mark >= 60) return 'D';
  if (mark >= 50) return 'E';
  return 'Fail';
};

const getGpaPoint = (gradeLetter) => {
  switch (gradeLetter) {
    case 'A': return 4.0;
    case 'B': return 3.0;
    case 'C': return 2.0;
    case 'D': return 1.0;
    case 'E': return 0.0;
    default: return 0.0;
  }
};

// Generate PDF from HTML template using html-pdf-node
const generatePdfFromHtml = async (htmlContent) => {
  console.log('🔄 Converting HTML to PDF...');
  
  const options = {
    format: 'A4',
    printBackground: true,
    margin: {
      top: '10mm',
      right: '10mm',
      bottom: '10mm',
      left: '10mm'
    },
    preferCSSPageSize: true,
    displayHeaderFooter: false,
    // High quality settings
    quality: 100,
    type: 'pdf',
    timeout: 30000
  };

  const file = { content: htmlContent };
  
  try {
    const pdfBuffer = await htmlPdf.generatePdf(file, options);
    return pdfBuffer;
  } catch (error) {
    console.error('❌ HTML to PDF conversion failed:', error);
    throw new Error(`HTML to PDF conversion failed: ${error.message}`);
  }
};

// --- UNIFIED TRANSCRIPT GENERATION FUNCTION ---
const generateTranscript = async (studentIdentifier, isStudentRequest = false, studentId = null) => {
  const startTime = Date.now();
  
  try {
    console.log(`📄 Generating transcript for: ${studentIdentifier}`);
    
    // Find student - handle both public verification and authenticated student requests
    let student;
    if (isStudentRequest && studentId) {
      // For authenticated student requests, use the studentId from token
      student = await Student.findById(studentId).populate('department');
    } else {
      // For public verification, search by certificate code or student ID
      student = await Student.findOne({ 
        $or: [
          { certificateCode: studentIdentifier },
          { studentId: studentIdentifier }
        ]
      }).populate('department');
    }
    
    if (!student) {
      console.log(`❌ Student not found for identifier: ${studentIdentifier}`);
      throw new Error('Transcript not found');
    }
    
    console.log(`✅ Found student: ${student.name}`);
    
    const grades = await Grade.find({ student: student._id }).populate('course');
    console.log(`📚 Found ${grades.length} grades`);
    
    if (grades.length === 0) {
      throw new Error('No grades found for this student');
    }
    
    // Load HTML template
    const templateContent = await loadTemplate();
    
    // Apply header image
    let htmlTemplate = templateContent;
    if (cachedHeaderImage) {
      htmlTemplate = htmlTemplate.replace('src="header.png"', `src="${cachedHeaderImage}"`);
    } else {
      htmlTemplate = htmlTemplate.replace('<img src="header.png" class="w-full h-auto block" alt="Header" />', '<!-- Header image not found -->');
    }
    
    // Calculate totals and GPA
    let totalMarks = 0;
    let totalGpaPoints = 0;
    grades.forEach(g => { 
      totalMarks += g.mark;
      const gradeLetter = getGradeLetter(g.mark);
      totalGpaPoints += getGpaPoint(gradeLetter);
    });
    
    const averageMark = grades.length > 0 ? (totalMarks / grades.length) : 0;
    const finalGradeLetter = getGradeLetter(averageMark);
    const gpa = grades.length > 0 ? (totalGpaPoints / grades.length).toFixed(2) : '0.00';
    
    // Generate dynamic course rows HTML in 2-column format (exactly as your template expects)
    let courseRowsHtml = '';
    const totalRows = Math.ceil(grades.length / 2); // Calculate how many rows we need
    
    for (let rowIndex = 0; rowIndex < totalRows; rowIndex++) {
      const leftIndex = rowIndex * 2;
      const rightIndex = leftIndex + 1;
      
      const leftGrade = grades[leftIndex];
      const rightGrade = grades[rightIndex];
      
      courseRowsHtml += `
      <tr>
        <td class="border border-black py-1 font-normal">${leftGrade ? leftIndex + 1 : ''}</td>
        <td class="border border-black py-1 px-2 text-left font-bold">${leftGrade ? leftGrade.course.name : ''}</td>
        <td class="border border-black py-1 font-bold">${leftGrade ? leftGrade.mark : ''}</td>
        <td class="border border-black py-1 font-normal">${rightGrade ? rightIndex + 1 : ''}</td>
        <td class="border border-black py-1 px-2 text-left font-bold">${rightGrade ? rightGrade.course.name : ''}</td>
        <td class="border border-black py-1 font-bold">${rightGrade ? rightGrade.mark : ''}</td>
        <td class="border border-black print-exact"></td>
        <td class="border border-black print-exact"></td>
      </tr>`;
    }
    
    // Build replacement map for single-pass replacement (exactly matching your template placeholders)
    const replacementMap = new Map([
      ['__NAME__', student.name],
      ['__BATCH__', student.batch || 'N/A'],
      ['__FACULTY__', student.department.name],
      ['__YEAR__', new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })],
      ['__DEPARTMENT__', student.department.diplomaName],
      ['__TOTALMARKS__', totalMarks.toString()],
      ['__AVERAGE__', Math.round(averageMark).toString()],
      ['__FINALGRADE__', finalGradeLetter],
      ['__GPA__', gpa],
      ['__ACADEMIC_OFFICER__', student.department.academicOfficer || ''],
      ['__DEAN_OF_DEPARTMENT__', student.department.dean || ''],
      ['__COURSE_ROWS__', courseRowsHtml]
    ]);
    
    // Single-pass replacement - much faster than multiple regex operations
    const placeholderRegex = new RegExp(Array.from(replacementMap.keys()).join('|'), 'g');
    htmlTemplate = htmlTemplate.replace(placeholderRegex, (match) => {
      return replacementMap.get(match) || match;
    });
    
    console.log('🔄 Converting HTML template to PDF...');
    
    // Generate PDF from HTML template
    const pdfBuffer = await generatePdfFromHtml(htmlTemplate);
    
    const endTime = Date.now();
    console.log(`✅ PDF generated successfully from HTML template in ${endTime - startTime}ms, size: ${pdfBuffer.length} bytes`);
    
    return pdfBuffer;

  } catch (error) {
    const endTime = Date.now();
    console.error(`❌ Transcript Generation Error after ${endTime - startTime}ms:`, error);
    throw error;
  }
};

// --- PUBLIC TRANSCRIPT GENERATION (by certificate code or student ID) ---
export const generateTranscriptFromExcel = async (req, res) => {
  try {
    const { code } = req.params;
    const pdfBuffer = await generateTranscript(code, false);
    
    // Optimized response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.setHeader('Content-Disposition', `attachment; filename="transcript_${code}.pdf"`);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    
    // Send the PDF buffer directly
    res.end(pdfBuffer);

  } catch (error) {
    console.error('Public Transcript Generation Error:', error);
    if (error.message === 'Transcript not found') {
      res.status(404).json({ message: 'Transcript not found' });
    } else if (error.message === 'No grades found for this student') {
      res.status(404).json({ message: 'No grades found for this student' });
    } else {
      res.status(500).json({ message: 'Server Error', error: error.message });
    }
  }
};

// --- AUTHENTICATED STUDENT TRANSCRIPT GENERATION ---
export const generateStudentTranscript = async (req, res) => {
  try {
    const studentId = req.user.id; // From authentication middleware
    const pdfBuffer = await generateTranscript(null, true, studentId);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="transcript_${req.user.studentId}.pdf"`);
    res.end(pdfBuffer);

  } catch (error) {
    console.error('Student Transcript Generation Error:', error);
    if (error.message === 'Transcript not found') {
      res.status(404).json({ message: 'Student not found' });
    } else if (error.message === 'No grades found for this student') {
      res.status(404).json({ message: 'No grades found for this student' });
    } else {
      res.status(500).json({ message: 'Server Error', error: error.message });
    }
  }
};

// --- LEGACY SIMPLE TRANSCRIPT (kept for backward compatibility) ---
export const generateSimpleTranscript = async (req, res) => {
  try {
    const { code } = req.params;
    const pdfBuffer = await generateTranscript(code, false);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="transcript_${code}.pdf"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Simple Transcript Generation Error:', error);
    if (error.message === 'Transcript not found') {
      res.status(404).json({ message: 'Transcript not found' });
    } else if (error.message === 'No grades found for this student') {
      res.status(404).json({ message: 'No grades found for this student' });
    } else {
      res.status(500).json({ message: 'Server Error', error: error.message });
    }
  }
};