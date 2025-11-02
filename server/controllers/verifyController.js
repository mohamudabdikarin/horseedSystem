import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Import all our new models ---
import Student from '../models/Student.js';
import Grade from '../models/Grade.js';

// --- ES Module equivalent for __dirname ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Paths to your new templates ---
const certificateTemplatePath = path.join(__dirname, '..', 'certificate_template.jpg');
const transcriptTemplatePath = path.join(__dirname, '..', 'transcript_template.jpg');


// --- Helper Function: Grade Calculation ---
// (Based on your transcript image)
const getGradeLetter = (mark) => {
  if (mark >= 100) return 'A'; // Assuming 100-90 is A
  if (mark >= 90) return 'A';
  if (mark >= 80) return 'B';
  if (mark >= 70) return 'C';
  if (mark >= 60) return 'D'; // Assuming 69-60 is D
  if (mark >= 50) return 'E'; // Assuming 59-50 is E
  return 'Fail';
};

const getGpaPoint = (gradeLetter) => {
  switch (gradeLetter) {
    case 'A': return 4.0;
    case 'B': return 3.0;
    case 'C': return 2.0;
    case 'D': return 1.0;
    case 'E': return 0.0; // Assuming E is a pass but 0 points
    default: return 0.0;
  }
};


// --- 1. Public Check Endpoint ---

// @desc    Check if a student exists by their PUBLIC ID
// @route   GET /api/verify/:studentId
// @access  Public
const checkStudentExists = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findOne({ studentId });

    if (!student) {
      return res.status(404).json({ message: 'Student ID not found or invalid' });
    }
    
    // Found! Send a simple 200 OK.
    // The frontend will now call the PDF endpoints.
    res.status(200).json({ message: 'Student verified', studentName: student.name });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


// --- 2. Certificate Generation Endpoint ---

// @desc    Generate a PDF certificate for a student
// @route   GET /api/verify/certificate/:studentId
// @access  Public
const generateCertificate = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findOne({ studentId }).populate('department');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    if (!student.department) {
       return res.status(404).json({ message: 'Student has no department' });
    }
    if (student.status !== 'Graduated' || !student.graduationDate) {
      return res.status(400).json({ message: 'Student has not graduated yet' });
    }

    // --- PDF Generation Logic ---
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage(); // Add a blank page

    // Load the JPG template bytes
    const templateBytes = await fs.readFile(certificateTemplatePath);
    // Embed the JPG image
    const templateImage = await pdfDoc.embedJpg(templateBytes);
    
    // Get dimensions of the image and scale page to fit
    const { width, height } = templateImage.scale(1);
    page.setSize(width, height);

    // Draw the template image as the background
    page.drawImage(templateImage, { x: 0, y: 0, width, height });

    // Load fonts
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // --- Get Data to Draw ---
    const studentName = student.name; // e.g., "ABDIHAKIM DAHIR MOHAMUD"
    const diplomaName = student.department.diplomaName; // e.g., "diploma of Computer Science"
    const graduationDate = student.graduationDate.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    }); // e.g., "August 27, 2025"
    const academicOfficer = student.department.academicOfficer;
    const director = student.department.dean; // Using Dean as Director, as per your image

    // --- Draw Text ---
    // *** YOU MUST MANUALLY ADJUST THESE (X, Y) COORDINATES ***
    
    // Student Name (Centered, Bold)
    const nameWidth = boldFont.widthOfTextAtSize(studentName, 20);
    page.drawText(studentName, {
      x: (width - nameWidth) / 2,
      y: 430, // Guessed Y
      size: 20,
      font: boldFont,
      color: rgb(0, 0, 0),
    });

    // Diploma Name (Centered)
    const diplomaWidth = font.widthOfTextAtSize(diplomaName, 14);
    page.drawText(diplomaName, {
      x: (width - diplomaWidth) / 2 + 10, // Small adjustment
      y: 360, // Guessed Y
      size: 14,
      font: font,
      color: rgb(0.1, 0.1, 0.1),
    });

    // Graduation Date (Centered)
    const dateText = `On ${graduationDate}`;
    const dateWidth = font.widthOfTextAtSize(dateText, 14);
     page.drawText(dateText, {
      x: (width - dateWidth) / 2,
      y: 330, // Guessed Y
      size: 14,
      font: font,
      color: rgb(0.1, 0.1, 0.1),
    });

    // Officers (Fixed position)
    page.drawText(academicOfficer, { x: 190, y: 260, size: 12, font: font });
    page.drawText(director, { x: 580, y: 260, size: 12, font: font });

    // --- Finalize and Send PDF ---
    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="certificate_${studentId}.pdf"`);
    res.send(Buffer.from(pdfBytes));

  } catch (error) {
    console.error('Certificate Generation Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


// --- 3. Transcript Generation Endpoint ---

// @desc    Generate a PDF transcript for a student
// @route   GET /api/verify/transcript/:studentId
// @access  Public
const generateTranscript = async (req, res) => {
   try {
    const { code } = req.params;
   const student = await Student.findOne({ certificateCode: code }).populate('department');

    if (!student) {
      return res.status(404).json({ message: 'Transcript not found' });
    } 
    
    // Get all grades for this student
    const grades = await Grade.find({ student: student._id }).populate('course');

    // --- PDF Generation Logic ---
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const templateBytes = await fs.readFile(transcriptTemplatePath);
    const templateImage = await pdfDoc.embedJpg(templateBytes);
    const { width, height } = templateImage.scale(1);
    page.setSize(width, height);
    page.drawImage(templateImage, { x: 0, y: 0, width, height });

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // --- Draw Header Info ---
    // *** YOU MUST MANUALLY ADJUST THESE (X, Y) COORDINATES ***
    page.drawText(student.name, { x: 140, y: 646, size: 11, font: font });
    page.drawText(student.batch, { x: 570, y: 646, size: 11, font: font });
    page.drawText(student.department.name, { x: 140, y: 628, size: 11, font: font });
    page.drawText(student.department.diplomaName, { x: 140, y: 610, size: 11, font: font });
    // Date of issue:
    const issueDate = new Date().toLocaleDateString('en-GB'); // e.g., 01/11/2025
    page.drawText(issueDate, { x: 570, y: 628, size: 11, font: font });

    // --- Draw Grades Table (The Loop) ---
    let currentY = 560; // Starting Y for the first row
    const rowHeight = 22; // Height of each row
    let totalMarks = 0;
    
    // We can only show 8, as per the template
    const gradesToShow = grades.slice(0, 8); 

    for (let i = 0; i < gradesToShow.length; i++) {
      const grade = gradesToShow[i];
      const courseName = grade.course.name;
      const mark = grade.mark.toString();
      
      let xPos;
      let yPos = currentY - (i * rowHeight);

      if (i < 4) {
        // Left Column (No: 1-4)
        page.drawText((i + 1).toString(), { x: 70, y: yPos, size: 11, font: font });
        page.drawText(courseName, { x: 120, y: yPos, size: 11, font: font });
        page.drawText(mark, { x: 395, y: yPos, size: 11, font: font });
      } else {
        // Right Column (No: 5-8)
        yPos = currentY - ((i - 4) * rowHeight); // Reset Y for 2nd column
        page.drawText((i + 1).toString(), { x: 445, y: yPos, size: 11, font: font });
        page.drawText(courseName, { x: 490, y: yPos, size: 11, font: font });
        page.drawText(mark, { x: 710, y: yPos, size: 11, font: font });
      }
      totalMarks += grade.mark;
    }

    // --- Draw Footer Info ---
    const averageMark = grades.length > 0 ? (totalMarks / grades.length) : 0;
    const finalGradeLetter = getGradeLetter(averageMark);
    // GPA calculation (simple average of points)
    const totalGpaPoints = grades.reduce((acc, g) => acc + getGpaPoint(getGradeLetter(g.mark)), 0);
    const gpa = grades.length > 0 ? (totalGpaPoints / grades.length).toFixed(2) : "N/A";

    page.drawText(totalMarks.toString(), { x: 710, y: 442, size: 11, font: boldFont });
    page.drawText(averageMark.toFixed(2) + '%', { x: 710, y: 412, size: 11, font: boldFont });
    page.drawText(finalGradeLetter, { x: 710, y: 382, size: 11, font: boldFont });
    page.drawText(gpa.toString(), { x: 710, y: 345, size: 11, font: boldFont }); // Assumed Y for GPA

    // --- Draw Officers ---
    page.drawText(student.department.academicOfficer, { x: 170, y: 190, size: 11, font: boldFont });
    page.drawText(student.department.dean, { x: 530, y: 190, size: 11, font: boldFont });

    // --- Finalize and Send PDF ---
    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="transcript_${studentId}.pdf"`);
    res.send(Buffer.from(pdfBytes));

  } catch (error) {
    console.error('Transcript Generation Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


export {
  checkStudentExists,
  generateCertificate,
  generateTranscript
};