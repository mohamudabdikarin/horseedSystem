import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from '../models/Student.js';
import Grade from '../models/Grade.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Enhanced PDF generation using PDF-lib with better styling
const generateEnhancedPdf = async (student, grades) => {
  console.log('📄 Generating enhanced PDF transcript...');
  
  // Create PDF document
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 size
  
  // Load fonts
  const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  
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
  
  // Colors
  const headerColor = rgb(0.1, 0.2, 0.5); // Dark blue
  const accentColor = rgb(0.2, 0.4, 0.7); // Medium blue
  const textColor = rgb(0, 0, 0); // Black
  const lightGray = rgb(0.9, 0.9, 0.9);
  
  let yPosition = 800;
  
  // Header section with better styling
  page.drawRectangle({
    x: 50,
    y: yPosition - 10,
    width: 495,
    height: 60,
    color: lightGray,
  });
  
  // Institution name
  page.drawText('HORSEED INTERNATIONAL UNIVERSITY', {
    x: 150,
    y: yPosition + 25,
    size: 18,
    font: boldFont,
    color: headerColor,
  });
  
  // Title
  page.drawText('OFFICIAL ACADEMIC TRANSCRIPT', {
    x: 180,
    y: yPosition,
    size: 16,
    font: boldFont,
    color: headerColor,
  });
  
  yPosition -= 80;
  
  // Student Information Section
  page.drawText('STUDENT INFORMATION', {
    x: 50,
    y: yPosition,
    size: 14,
    font: boldFont,
    color: accentColor,
  });
  
  // Draw underline
  page.drawLine({
    start: { x: 50, y: yPosition - 5 },
    end: { x: 250, y: yPosition - 5 },
    thickness: 2,
    color: accentColor,
  });
  
  yPosition -= 25;
  
  // Student details in two columns
  const leftColumn = 70;
  const rightColumn = 320;
  
  page.drawText('Full Name:', { x: leftColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(student.name, { x: leftColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  page.drawText('Student ID:', { x: rightColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(student.studentId || 'N/A', { x: rightColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  yPosition -= 20;
  
  page.drawText('Faculty:', { x: leftColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(student.department.name, { x: leftColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  page.drawText('Batch:', { x: rightColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(student.batch || 'N/A', { x: rightColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  yPosition -= 20;
  
  page.drawText('Department:', { x: leftColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(student.department.diplomaName, { x: leftColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  page.drawText('Issue Date:', { x: rightColumn, y: yPosition, size: 11, font: boldFont, color: textColor });
  page.drawText(new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }), { x: rightColumn + 80, y: yPosition, size: 11, font: font, color: textColor });
  
  yPosition -= 40;
  
  // Academic Record Section
  page.drawText('ACADEMIC RECORD', {
    x: 50,
    y: yPosition,
    size: 14,
    font: boldFont,
    color: accentColor,
  });
  
  // Draw underline
  page.drawLine({
    start: { x: 50, y: yPosition - 5 },
    end: { x: 200, y: yPosition - 5 },
    thickness: 2,
    color: accentColor,
  });
  
  yPosition -= 30;
  
  // Table header with background
  const tableTop = yPosition;
  page.drawRectangle({
    x: 50,
    y: tableTop - 20,
    width: 495,
    height: 25,
    color: lightGray,
  });
  
  // Table headers
  page.drawText('No.', { x: 60, y: tableTop - 10, size: 11, font: boldFont, color: textColor });
  page.drawText('Course Name', { x: 100, y: tableTop - 10, size: 11, font: boldFont, color: textColor });
  page.drawText('Credits', { x: 350, y: tableTop - 10, size: 11, font: boldFont, color: textColor });
  page.drawText('Marks', { x: 420, y: tableTop - 10, size: 11, font: boldFont, color: textColor });
  page.drawText('Grade', { x: 480, y: tableTop - 10, size: 11, font: boldFont, color: textColor });
  
  yPosition -= 25;
  
  // Table border
  page.drawRectangle({
    x: 50,
    y: yPosition - (grades.length * 20) - 5,
    width: 495,
    height: (grades.length * 20) + 30,
    borderColor: rgb(0.5, 0.5, 0.5),
    borderWidth: 1,
  });
  
  // Course rows
  grades.forEach((grade, index) => {
    if (yPosition < 100) return; // Stop if we run out of space
    
    const gradeLetter = getGradeLetter(grade.mark);
    const rowColor = index % 2 === 0 ? rgb(1, 1, 1) : rgb(0.98, 0.98, 0.98);
    
    // Alternate row background
    page.drawRectangle({
      x: 50,
      y: yPosition - 15,
      width: 495,
      height: 20,
      color: rowColor,
    });
    
    page.drawText(`${index + 1}`, { x: 60, y: yPosition - 5, size: 10, font: font, color: textColor });
    
    // Truncate long course names
    const courseName = grade.course.name.length > 30 ? 
      grade.course.name.substring(0, 30) + '...' : 
      grade.course.name;
    page.drawText(courseName, { x: 100, y: yPosition - 5, size: 10, font: font, color: textColor });
    
    page.drawText('3', { x: 360, y: yPosition - 5, size: 10, font: font, color: textColor }); // Default credits
    page.drawText(`${grade.mark}`, { x: 430, y: yPosition - 5, size: 10, font: font, color: textColor });
    page.drawText(gradeLetter, { x: 490, y: yPosition - 5, size: 10, font: boldFont, color: textColor });
    
    yPosition -= 20;
  });
  
  yPosition -= 30;
  
  // Summary Section
  page.drawRectangle({
    x: 300,
    y: yPosition - 80,
    width: 245,
    height: 90,
    color: lightGray,
    borderColor: accentColor,
    borderWidth: 2,
  });
  
  page.drawText('ACADEMIC SUMMARY', {
    x: 320,
    y: yPosition - 10,
    size: 12,
    font: boldFont,
    color: accentColor,
  });
  
  yPosition -= 30;
  
  page.drawText(`Total Courses: ${grades.length}`, { x: 320, y: yPosition, size: 11, font: boldFont, color: textColor });
  yPosition -= 15;
  page.drawText(`Total Marks: ${totalMarks}`, { x: 320, y: yPosition, size: 11, font: boldFont, color: textColor });
  yPosition -= 15;
  page.drawText(`Average: ${Math.round(averageMark)}%`, { x: 320, y: yPosition, size: 11, font: boldFont, color: textColor });
  yPosition -= 15;
  page.drawText(`Final Grade: ${finalGradeLetter}`, { x: 320, y: yPosition, size: 12, font: boldFont, color: headerColor });
  yPosition -= 15;
  page.drawText(`GPA: ${gpa}/4.0`, { x: 320, y: yPosition, size: 12, font: boldFont, color: headerColor });
  
  // Footer with signatures
  yPosition = 120;
  
  page.drawText('CERTIFICATION', {
    x: 50,
    y: yPosition,
    size: 12,
    font: boldFont,
    color: accentColor,
  });
  
  yPosition -= 20;
  
  page.drawText('This is to certify that the above information is true and correct as per university records.', {
    x: 50,
    y: yPosition,
    size: 10,
    font: italicFont,
    color: textColor,
  });
  
  yPosition -= 40;
  
  // Signature lines
  page.drawLine({
    start: { x: 80, y: yPosition },
    end: { x: 200, y: yPosition },
    thickness: 1,
    color: textColor,
  });
  
  page.drawLine({
    start: { x: 350, y: yPosition },
    end: { x: 470, y: yPosition },
    thickness: 1,
    color: textColor,
  });
  
  yPosition -= 15;
  
  page.drawText('Academic Officer', { x: 100, y: yPosition, size: 10, font: boldFont, color: textColor });
  page.drawText(`Dean of ${student.department.name}`, { x: 360, y: yPosition, size: 10, font: boldFont, color: textColor });
  
  yPosition -= 10;
  
  page.drawText(student.department.academicOfficer || '', { x: 100, y: yPosition, size: 9, font: font, color: textColor });
  page.drawText(student.department.dean || '', { x: 360, y: yPosition, size: 9, font: font, color: textColor });
  
  // Generate PDF
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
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
    
    // Generate PDF using enhanced PDF-lib
    const pdfBuffer = await generateEnhancedPdf(student, grades);
    
    const endTime = Date.now();
    console.log(`✅ PDF generated successfully in ${endTime - startTime}ms, size: ${pdfBuffer.length} bytes`);
    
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

// Export functions
export { generateTranscriptFromExcel, generateStudentTranscript, generateSimpleTranscript };