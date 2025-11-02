import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';

// --- PDF.js Worker Setup ---
// This is required for pdf.js to work in a web environment.
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// --- Configuration ---
const API_BASE_URL = 'http://localhost:5001/api/verify';


// --- PDF Renderer Component ---
// This component takes a PDF document object and renders it to a canvas.
const PdfRenderer = ({ pdfDocument }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current) return;

    const renderPage = async () => {
      // Get the first page
      const page = await pdfDocument.getPage(1);
      
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      // Set the render scale. Higher is better quality.
      const scale = 2;
      const viewport = page.getViewport({ scale });

      // Set canvas dimensions to match the PDF page
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // Render the PDF page into the canvas context
      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      await page.render(renderContext).promise;
    };

    renderPage();
  }, [pdfDocument]);

  return (
    <div className="flex justify-center bg-slate-200 p-4 rounded-md shadow-inner">
      <canvas ref={canvasRef} className="w-full h-auto max-w-full" />
    </div>
  );
};


// --- Main Verification Page ---
const VerifyPage = () => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State for the verified student
  const [studentName, setStudentName] = useState(null);
  const [activeTab, setActiveTab] = useState('certificate'); // 'certificate' or 'transcript'
  const [pdfDocument, setPdfDocument] = useState(null); // The loaded pdf.js document
  
  const canvasRef = useRef(null); // We need a ref to the canvas for downloading

  // 1. Handle the initial ID search
  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code) return;

    setIsLoading(true);
    setError(null);
    setStudentName(null);
    setPdfDocument(null);

    try {
      const checkUrl = `${API_BASE_URL}/${code.trim()}`;
      const checkResponse = await axios.get(checkUrl);
      
      setStudentName(checkResponse.data.studentName);
      await loadPdf('certificate');

    } catch (err) {
      setStudentName(null);
      if (err.response && err.response.status === 404) {
        setError('Student ID not found or is invalid.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Load the requested PDF (Certificate or Transcript)
  const loadPdf = async (type) => {
    try {
      setPdfDocument(null); // Clear previous PDF
      setActiveTab(type);

      const pdfUrl = `${API_BASE_URL}/${type}/${code.trim()}`;
      
      // Fetch the PDF as a raw data buffer
      const response = await axios.get(pdfUrl, {
        responseType: 'arraybuffer',
      });

      // Load the data into pdf.js
      const loadingTask = pdfjsLib.getDocument(response.data);
      const doc = await loadingTask.promise;
      setPdfDocument(doc);

    } catch (err) {
      console.error(`Failed to load ${type}:`, err);
      setError('Certificate Code not found or is invalid.');
    }
  };
  
  // 3. Handle Download as JPG
  const handleDownloadJpg = () => {
    // Find the canvas rendered by the child component
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      alert('Could not find canvas to download.');
      return;
    }
    
    // Convert canvas to JPG image data
    const imageData = canvas.toDataURL('image/jpeg', 0.9); // 0.9 = 90% quality
    
    // Create a temporary link to trigger the download
    const link = document.createElement('a');
    link.href = imageData;
    link.download = `${activeTab}_${code}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // 4. Handle Download as PDF
  const handleDownloadPdf = () => {
    // This is simple, just link directly to the API endpoint
   const pdfUrl = `${API_BASE_URL}/${activeTab}/${code.trim()}`;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.target = '_blank';
    link.download = `${activeTab}_${code}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background-light p-4 md:p-8">
      
      {/* --- Search Box --- */}
      <div className="w-full max-w-xl bg-background p-8 rounded-lg shadow-xl border border-accent-border mt-12">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Horseed Academy Logo" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-text mb-2">
            Document Verification
          </h1>
          <p className="text-text-secondary">
            Enter the Certificate code to verify authenticity.
          </p>
        </div>

        <form onSubmit={handleVerify}>
          <div>
            <label htmlFor="certificateCode" className="block text-sm font-medium text-text-secondary">
              Certificate Code No.
            </label>
            <input
              type="text"
              id="studentId"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., 0903"
              className="mt-1 block w-full px-4 py-3 border border-accent-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 w-full px-6 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
      </div>

      {/* --- Results Area --- */}
      {isLoading && <p className="mt-6 text-primary">Loading document...</p>}
      {error && <p className="mt-6 text-accent-danger font-medium">{error}</p>}

      {studentName && (
        <div className="w-full max-w-4xl mt-10 bg-background p-6 rounded-lg shadow-xl border border-accent-border">
          
          {/* --- Verified Header --- */}
          <div className="border-b border-accent-border pb-4 mb-6">
            <h2 className="text-2xl font-bold text-green-700">Student Verified</h2>
            <p className="text-lg text-text-secondary">{studentName}</p>
          </div>

          {/* --- Tab Buttons --- */}
          <div className="flex space-x-2 mb-4">
            <button
              onClick={() => loadPdf('certificate')}
              className={`px-4 py-2 font-medium rounded-md ${
                activeTab === 'certificate'
                  ? 'bg-primary text-white'
                  : 'bg-background-light text-text-secondary hover:bg-slate-200'
              }`}
            >
              Certificate
            </button>
            <button
              onClick={() => loadPdf('transcript')}
              className={`px-4 py-2 font-medium rounded-md ${
                activeTab === 'transcript'
                  ? 'bg-primary text-white'
                  : 'bg-background-light text-text-secondary hover:bg-slate-200'
              }`}
            >
              Transcript
            </button>
          </div>

          {/* --- Document Renderer --- */}
          {pdfDocument ? (
            <PdfRenderer pdfDocument={pdfDocument} />
          ) : (
            <p>Loading document...</p>
          )}

          {/* --- Download Buttons --- */}
          {pdfDocument && (
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                onClick={handleDownloadPdf}
                className="flex-1 px-6 py-3 bg-accent-danger text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition-colors"
              >
                Download as PDF
              </button>
              <button
                onClick={handleDownloadJpg}
                className="flex-1 px-6 py-3 bg-slate-600 text-white font-bold rounded-lg shadow-md hover:bg-slate-700 transition-colors"
              >
                Download as JPG
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default VerifyPage;