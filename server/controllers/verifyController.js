import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from '../models/Student.js';

// --- ES Module equivalent for __dirname ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const certificateTemplatePath = path.join(__dirname, '..', 'certificate_template.jpg');

// --- 1. Public Check Endpoint ---
const checkStudentExists = async (req, res) => {
  try {
    const { code } = req.params;
    
    // Build search query - only search by certificateCode if it's not null
    const searchQuery = {
      $or: [
        { studentId: code }
      ]
    };
    
    // Only add certificateCode to search if the code looks like a certificate code
    // (you can adjust this logic based on your certificate code format)
    if (code && code.length === 4 && !isNaN(code)) {
      searchQuery.$or.push({ certificateCode: code });
    }
    
    const student = await Student.findOne(searchQuery).populate('department');
    
    if (!student) {
      return res.status(404).json({ message: 'Student ID or Certificate Code not found' });
    }
    
    res.status(200).json({ 
      message: 'Student verified', 
      studentName: student.name,
      certificateCode: student.certificateCode || null,
      studentId: student.studentId,
      status: student.status,
      graduationDate: student.graduationDate,
      department: student.department?.name
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- 2. Certificate Generation Endpoint ---
const generateCertificate = async (req, res) => {
  try {
    const { code } = req.params;
    // --- Search by certificateCode OR studentId ---
    const student = await Student.findOne({ 
      $or: [
        { certificateCode: code },
        { studentId: code }
      ]
    }).populate('department');

    if (!student) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    if (!student.department) {
       return res.status(404).json({ message: 'Student has no department' });
    }
    if (student.status !== 'Graduated' || !student.graduationDate) {
      return res.status(400).json({ message: 'Student has not graduated yet' });
    }

    // --- PDF Generation Logic ---
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const templateBytes = await fs.readFile(certificateTemplatePath);
    const templateImage = await pdfDoc.embedJpg(templateBytes);
    
    // --- High Resolution Certificate ---
    // Your template dimensions in pixels
    const templateWidth = 3508;
    const templateHeight = 2481;

    // Set the PDF page size to match the template at full resolution
    // Using the template dimensions directly (1 pixel = 1 point for high quality)
    page.setSize(templateWidth, templateHeight);
    
    // Draw the image at full resolution
    page.drawImage(templateImage, { 
      x: 0, 
      y: 0, 
      width: templateWidth, 
      height: templateHeight 
    });

    // Coordinate conversion function (no scaling needed, just Y-axis flip)
    const convert = (x_px, y_px) => {
      // We only flip the Y-axis (Image_Height - Y)
      const new_y = templateHeight - y_px;
      return { x: x_px, y: new_y };
    };

    // Load Times New Roman Font
    const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    // --- Get All Data to Draw ---
    const studentName = student.name;
    const diplomaName = student.department.diplomaName;
    const graduationDate = `On ${student.graduationDate.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    })}`;
    const academicOfficer = student.department.academicOfficer;
    const director = student.department.dean;
    const studentId = student.studentId;
    const certificateCode = student.certificateCode;

    // --- Draw Text using YOUR coordinates at full resolution ---
    
    // Student ID (at X: 781, Y: 921)
    let coords = convert(790, 948);
    page.drawText(studentId, {
      x: coords.x,
      y: coords.y,
      size: 64,
      font: font,
      color: rgb(0, 0, 0),
    });

    // Certificate Code (at X: 2780, Y: 910)
    coords = convert(2780, 935);
    page.drawText(certificateCode, {
      x: coords.x,
      y: coords.y,
      size: 64,
      font: font,
      color: rgb(0, 0, 0),
    });

    // Student Name (36pt, Bold, CENTERED at Y: 1274)
    const nameSize = 100;
    const nameWidth = boldFont.widthOfTextAtSize(studentName, nameSize);
    const centerX = templateWidth / 2;
    coords = convert(1754, 1274); // Use center Y coordinate
    page.drawText(studentName, {
      x: centerX - (nameWidth / 2),
      y: coords.y,
      size: nameSize,
      font: boldFont,
      color: rgb(0, 0, 0),
    });

    // Diploma Name (18pt at X: 2184, Y: 1591)
    coords = convert(2184, 1591);
    page.drawText(diplomaName, {
      x: coords.x,
      y: coords.y,
      size: 50,
      font: font,
      color: rgb(0, 0, 0),
    });

    // Graduation Date (below diploma)
    coords = convert(1515, 1700);
    page.drawText(graduationDate, {
      x: coords.x,
      y: coords.y,
      size: 64,
      font: font,
      color: rgb(0, 0, 0),
    });

    // Academic Officer (at X: 419, Y: 2052)
    coords = convert(419, 2052);
    page.drawText(academicOfficer, {
      x: coords.x,
      y: coords.y,
      size: 48,
      font: font,
      color: rgb(0, 0, 0),
    });

    // Director (at X: 2263, Y: 2045)
    coords = convert(2263, 2045);
    page.drawText(director, {
      x: coords.x,
      y: coords.y,
      size: 48,
      font: font,
      color: rgb(0, 0, 0),
    });

    // --- Finalize and Send PDF ---
    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="certificate_${code}.pdf"`);
    res.send(Buffer.from(pdfBytes));

  } catch (error) {
    console.error('Certificate Generation Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
export {
  checkStudentExists,
  generateCertificate
};