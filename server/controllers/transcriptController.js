import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from '../models/Student.js';
import Grade from '../models/Grade.js';
import { findChromeExecutable } from '../scripts/find-chrome.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const transcriptTemplatePath = path.join(__dirname, '..', 'templates', 'transcript.html');

// Cache the HTML template for better performance
let cachedHtmlTemplate = null;
let cachedHeaderImage = null;

// Optimized template loading with better caching
const loadTemplate = async () => {
  if (!cachedHtmlTemplate) {
    console.log('Loading and caching HTML template...');
    try {
      cachedHtmlTemplate = await fs.readFile(transcriptTemplatePath, 'utf-8');
      
      // Pre-process template for faster replacements
      cachedHtmlTemplate = cachedHtmlTemplate
        .replace(/\s+/g, ' ') // Minimize whitespace
        .trim();
      
      // Also cache the header image
      const headerImagePath = path.join(__dirname, '..', 'templates', 'header.png');
      try {
        const headerImageBuffer = await fs.readFile(headerImagePath);
        cachedHeaderImage = `data:image/png;base64,${headerImageBuffer.toString('base64')}`;
        console.log('Header image cached successfully');
      } catch (error) {
        console.warn('Header image not found, using placeholder');
        cachedHeaderImage = null;
      }
    } catch (error) {
      console.error('Failed to load HTML template:', error);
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

// Browser pool for better performance - reuse browser instances
let browserPool = [];
const MAX_BROWSER_INSTANCES = 3;
let currentBrowserIndex = 0;

const getBrowserInstance = async () => {
  // Dynamic import for puppeteer to handle cases where it might not be available
  let puppeteer;
  try {
    const puppeteerModule = await import('puppeteer');
    puppeteer = puppeteerModule.default || puppeteerModule;
  } catch (error) {
    console.warn('Puppeteer not available, falling back to PDF-lib');
    return null;
  }

  // Find Chrome executable using our robust detection
  const chromeExecutable = await findChromeExecutable();
  
  if (!chromeExecutable) {
    console.warn('No Chrome executable found, falling back to PDF-lib');
    return null;
  }

  // If we don't have enough browsers in the pool, create one
  if (browserPool.length < MAX_BROWSER_INSTANCES) {
    const launchOptions = {
      headless: 'new',
      executablePath: chromeExecutable,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--disable-extensions',
        '--disable-web-security',
        '--allow-running-insecure-content',
        '--disable-features=VizDisplayCompositor',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection',
        '--memory-pressure-off',
        // High-quality rendering flags
        '--force-device-scale-factor=2',
        '--high-dpi-support=1',
        '--force-color-profile=srgb',
        '--disable-lcd-text',
        '--disable-font-subpixel-positioning',
        // Additional Render compatibility flags
        '--single-process',
        '--no-zygote',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-sync'
      ]
    };

    const browser = await puppeteer.launch(launchOptions);
    browserPool.push(browser);
    return browser;
  }
  
  // Round-robin selection from pool
  const browser = browserPool[currentBrowserIndex];
  currentBrowserIndex = (currentBrowserIndex + 1) % browserPool.length;
  
  // Check if browser is still connected
  if (!browser.isConnected()) {
    // Replace disconnected browser
    const launchOptions = {
      headless: 'new',
      executablePath: chromeExecutable,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--disable-extensions',
        '--disable-web-security',
        '--allow-running-insecure-content',
        '--disable-features=VizDisplayCompositor',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection',
        '--memory-pressure-off',
        // High-quality rendering flags
        '--force-device-scale-factor=2',
        '--high-dpi-support=1',
        '--force-color-profile=srgb',
        '--disable-lcd-text',
        '--disable-font-subpixel-positioning',
        // Additional Render compatibility flags
        '--single-process',
        '--no-zygote',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-sync'
      ]
    };

    const newBrowser = await puppeteer.launch(launchOptions);
    browserPool[currentBrowserIndex - 1] = newBrowser;
    return newBrowser;
  }
  
  return browser;
};

// Helper function to generate PDF using Puppeteer - optimized for high quality
const generatePdfWithPuppeteer = async (htmlContent) => {
  let page = null;
  
  try {
    const browser = await getBrowserInstance();
    
    if (!browser) {
      throw new Error('Puppeteer not available');
    }
    
    console.log('Creating new page...');
    page = await browser.newPage();
    
    // Set high-resolution viewport for crisp rendering
    await page.setViewport({ 
      width: 1200, 
      height: 1600,
      deviceScaleFactor: 2 // High DPI for crisp text
    });
    
    // Disable unnecessary features for speed but keep quality
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const resourceType = req.resourceType();
      // Block unnecessary resources but allow fonts for quality
      if (['media', 'texttrack', 'object', 'beacon', 'csp_report', 'imageset'].includes(resourceType)) {
        req.abort();
      } else if (req.resourceType() === 'image') {
        // Allow base64 images but block external resources
        if (req.url().startsWith('data:')) {
          req.continue();
        } else {
          req.abort();
        }
      } else {
        req.continue();
      }
    });
    
    console.log('Setting HTML content...');
    // Wait for fonts to load for better quality
    await page.setContent(htmlContent, { 
      waitUntil: ['domcontentloaded', 'networkidle0'],
      timeout: 20000
    });
    
    // Wait for fonts to fully load
    await page.evaluateHandle('document.fonts.ready');
    
    console.log('Generating high-quality PDF...');
    // High-quality PDF generation settings
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        right: '15mm',
        bottom: '15mm',
        left: '15mm'
      },
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      timeout: 20000,
      // High-quality settings
      scale: 1.0, // Full scale for crisp rendering
      quality: 100, // Maximum quality for images
      omitBackground: false // Include background colors
    });
    
    return pdfBuffer;
  } catch (error) {
    console.error('PDF Generation Error Details:', {
      message: error.message,
      name: error.name
    });
    throw new Error(`PDF generation failed: ${error.message}`);
  } finally {
    // Don't close the browser, just close the page
    if (page) {
      try {
        await page.close();
        console.log('Page closed');
      } catch (e) {
        console.warn('Error closing page:', e.message);
      }
    }
  }
};

// Helper function to generate PDF using PDF-lib (fallback)
const generatePdfWithPdfLib = async (student, grades) => {
  console.log('Using PDF-lib fallback for transcript generation');
  
  // Create PDF document
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 size
  
  // Load fonts
  const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  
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
  
  // Draw content
  let yPosition = 800;
  
  // Title
  page.drawText('OFFICIAL TRANSCRIPT', {
    x: 200,
    y: yPosition,
    size: 24,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
  
  yPosition -= 50;
  
  // Student Info
  page.drawText(`Name: ${student.name}`, { x: 50, y: yPosition, size: 14, font: boldFont });
  page.drawText(`Batch: ${student.batch || 'N/A'}`, { x: 350, y: yPosition, size: 14, font: boldFont });
  yPosition -= 25;
  
  page.drawText(`Faculty: ${student.department.name}`, { x: 50, y: yPosition, size: 14, font: boldFont });
  page.drawText(`Date: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}`, { x: 350, y: yPosition, size: 14, font: boldFont });
  yPosition -= 25;
  
  page.drawText(`Department: ${student.department.diplomaName}`, { x: 50, y: yPosition, size: 14, font: boldFont });
  yPosition -= 50;
  
  // Course Table Header
  page.drawText('RESULT TABLE', { x: 250, y: yPosition, size: 16, font: boldFont });
  yPosition -= 30;
  
  page.drawText('No', { x: 50, y: yPosition, size: 12, font: boldFont });
  page.drawText('Course Name', { x: 100, y: yPosition, size: 12, font: boldFont });
  page.drawText('Marks', { x: 300, y: yPosition, size: 12, font: boldFont });
  page.drawText('Grade', { x: 400, y: yPosition, size: 12, font: boldFont });
  yPosition -= 20;
  
  // Draw line
  page.drawLine({
    start: { x: 50, y: yPosition },
    end: { x: 500, y: yPosition },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  yPosition -= 10;
  
  // Course rows - Dynamic based on actual grades
  grades.forEach((grade, index) => {
    if (yPosition < 100) return; // Stop if we run out of space
    
    const gradeLetter = getGradeLetter(grade.mark);
    
    page.drawText(`${index + 1}`, { x: 50, y: yPosition, size: 10, font: font });
    page.drawText(grade.course.name.substring(0, 25), { x: 100, y: yPosition, size: 10, font: font });
    page.drawText(`${grade.mark}`, { x: 300, y: yPosition, size: 10, font: font });
    page.drawText(gradeLetter, { x: 400, y: yPosition, size: 10, font: font });
    yPosition -= 15;
  });
  
  yPosition -= 20;
  
  // Summary
  page.drawText(`Total: ${totalMarks}`, { x: 300, y: yPosition, size: 12, font: boldFont });
  yPosition -= 20;
  page.drawText(`Average: ${Math.round(averageMark)}%`, { x: 300, y: yPosition, size: 12, font: boldFont });
  yPosition -= 20;
  page.drawText(`Grade: ${finalGradeLetter}`, { x: 300, y: yPosition, size: 12, font: boldFont });
  yPosition -= 20;
  page.drawText(`GPA: ${gpa}`, { x: 300, y: yPosition, size: 14, font: boldFont });
  
  // Signatures
  yPosition = 150;
  page.drawText('Academic Officer', { x: 100, y: yPosition, size: 12, font: boldFont });
  page.drawText(`Dean of ${student.department.name}`, { x: 350, y: yPosition, size: 12, font: boldFont });
  yPosition -= 20;
  page.drawText(student.department.academicOfficer || '', { x: 100, y: yPosition, size: 10, font: font });
  page.drawText(student.department.dean || '', { x: 350, y: yPosition, size: 10, font: font });
  
  // Generate PDF
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
};

// --- UNIFIED TRANSCRIPT GENERATION FUNCTION ---
const generateTranscript = async (studentIdentifier, isStudentRequest = false, studentId = null) => {
  const startTime = Date.now();
  
  try {
    console.log(`Generating transcript for: ${studentIdentifier}`);
    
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
      console.log(`Student not found for identifier: ${studentIdentifier}`);
      throw new Error('Transcript not found');
    }
    
    console.log(`Found student: ${student.name}`);
    
    const grades = await Grade.find({ student: student._id }).populate('course');
    console.log(`Found ${grades.length} grades`);
    
    if (grades.length === 0) {
      throw new Error('No grades found for this student');
    }
    
    // Try HTML/Puppeteer generation first, fallback to PDF-lib
    try {
      const templateContent = await loadTemplate();
      
      // Apply header image
      let htmlTemplate = templateContent;
      if (cachedHeaderImage) {
        htmlTemplate = htmlTemplate.replace('src="header.png"', `src="${cachedHeaderImage}"`);
      } else {
        htmlTemplate = htmlTemplate.replace('<img src="header.png" class="header-img" />', '<!-- Header image not found -->');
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
      
      // Generate dynamic course rows HTML in 2-column format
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
      
      // Build replacement map for single-pass replacement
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
      
      console.log('Starting PDF generation with Puppeteer...');
      
      // Generate PDF using optimized Puppeteer
      const pdfBuffer = await generatePdfWithPuppeteer(htmlTemplate);
      
      const endTime = Date.now();
      console.log(`PDF generated successfully with Puppeteer in ${endTime - startTime}ms, size: ${pdfBuffer.length} bytes`);
      
      return pdfBuffer;
      
    } catch (puppeteerError) {
      console.warn('Puppeteer generation failed, falling back to PDF-lib:', puppeteerError.message);
      
      // Fallback to PDF-lib generation
      const pdfBuffer = await generatePdfWithPdfLib(student, grades);
      
      const endTime = Date.now();
      console.log(`PDF generated successfully with PDF-lib fallback in ${endTime - startTime}ms, size: ${pdfBuffer.length} bytes`);
      
      return pdfBuffer;
    }

  } catch (error) {
    const endTime = Date.now();
    console.error(`Transcript Generation Error after ${endTime - startTime}ms:`, error);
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

// Graceful shutdown - close all browsers in pool
const gracefulShutdown = async (signal) => {
  console.log(`Received ${signal}, closing browser pool...`);
  try {
    await Promise.all(browserPool.map(browser => 
      browser.close().catch(err => console.error('Error closing browser:', err))
    ));
    browserPool = [];
    console.log('Browser pool closed successfully');
  } catch (error) {
    console.error('Error during shutdown:', error);
  }
  process.exit(0);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));