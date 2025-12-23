import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiCheckCircle, FiAlertCircle, FiDownload, FiFileText, FiLogIn } from 'react-icons/fi';
import logo from '../assets/images/logo.png';

// --- PDF.js Worker Setup ---
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

// --- Configuration ---
const API_BASE_URL = 'http://localhost:5001/api/verify';

// --- PDF Renderer Component ---
const PdfRenderer = ({ pdfDocument }) => {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const isRenderingRef = useRef(false);

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current) return;

    const renderPage = async () => {
      // Prevent multiple simultaneous renders
      if (isRenderingRef.current) return;
      
      isRenderingRef.current = true;
      
      try {
        // Cancel any existing render task
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const page = await pdfDocument.getPage(1);
        const canvas = canvasRef.current;
        
        // Double-check canvas is still available
        if (!canvas) return;
        
        const context = canvas.getContext('2d');
        
        // Clear the canvas before rendering
        context.clearRect(0, 0, canvas.width, canvas.height);
        
        const scale = 2;
        const viewport = page.getViewport({ scale });

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };
        
        renderTaskRef.current = page.render(renderContext);
        
        await renderTaskRef.current.promise;
        renderTaskRef.current = null;
      } catch (error) {
        if (error.name === 'RenderingCancelledException') {
          console.log('Rendering cancelled');
          return;
        }
        console.error('PDF rendering error:', error);
      } finally {
        isRenderingRef.current = false;
      }
    };

    renderPage();

    return () => {
      isRenderingRef.current = false;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDocument]); // Removed isRendering from dependencies

  return (
    <div className="flex justify-center bg-neutral-100 p-4 rounded-xl border border-neutral-200 shadow-inner overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-auto max-w-full rounded shadow-sm" />
    </div>
  );
};

// --- Main Verification Page ---
const VerifyPage = () => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [activeTab, setActiveTab] = useState('certificate');
  const [pdfDocument, setPdfDocument] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code) return;

    setIsLoading(true);
    setError(null);
    setStudentData(null);
    setPdfDocument(null);

    try {
      const checkUrl = `${API_BASE_URL}/${code.trim()}`;
      const checkResponse = await axios.get(checkUrl);
      
      setStudentData(checkResponse.data);
      
      // Only try to load PDF if student is graduated
      if (checkResponse.data.status === 'Graduated' && checkResponse.data.graduationDate) {
        await loadPdf('certificate');
      }

    } catch (err) {
      setStudentData(null);
      setPdfDocument(null);
      if (err.response && err.response.status === 404) {
        setError('Certificate Code not found or is invalid.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadPdf = async (type) => {
    try {
      setPdfDocument(null);
      setPdfLoading(true);
      setActiveTab(type);
      setError(null);

      const pdfUrl = `${API_BASE_URL}/${type}/${code.trim()}`;
      console.log(`Loading PDF from: ${pdfUrl}`);
      
      const response = await axios.get(pdfUrl, { 
        responseType: 'arraybuffer',
        headers: {
          'Accept': 'application/pdf',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });

      console.log(`PDF response received, size: ${response.data.byteLength} bytes`);
      console.log(`Content-Type: ${response.headers['content-type']}`);

      // Verify we got a PDF response
      if (!response.headers['content-type']?.includes('application/pdf')) {
        throw new Error(`Expected PDF but got ${response.headers['content-type']}`);
      }

      // Create a Uint8Array from the response data
      const pdfData = new Uint8Array(response.data);
      
      // Verify the PDF starts with the correct header
      const pdfHeader = String.fromCharCode(...pdfData.slice(0, 4));
      if (pdfHeader !== '%PDF') {
        console.error('Invalid PDF header:', pdfHeader);
        throw new Error('Invalid PDF format - missing PDF header');
      }

      console.log('PDF data validated, loading with PDF.js...');
      const loadingTask = pdfjsLib.getDocument(pdfData);
      const doc = await loadingTask.promise;
      setPdfDocument(doc);
      console.log('PDF loaded successfully');

    } catch (err) {
      console.error(`Failed to load ${type}:`, err);
      if (err.response) {
        console.error('Response status:', err.response.status);
        console.error('Response data:', err.response.data);
      }
      setError(`Failed to load ${type}. ${err.message || 'Document may be missing.'}`);
    } finally {
      setPdfLoading(false);
    }
  };
  
  const handleDownloadJpg = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      console.warn('Canvas not found for image download');
      return;
    }
    
    try {
      // Check if canvas has content
      const context = canvas.getContext('2d');
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const hasContent = imageData.data.some(channel => channel !== 0);
      
      if (!hasContent) {
        console.warn('Canvas appears to be empty');
        return;
      }
      
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${activeTab}_${code}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };
  
  const handleDownloadPdf = () => {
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
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Modern Grid Background */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-grid-pattern">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-radial-blue-large"></div>
      </div>

      {/* Navbar / Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 p-1">
            <img src={logo} alt="Horseed Academy Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-display font-bold text-xl text-primary-900 tracking-tight">Horseed Academy</span>
        </div>
        <Link 
          to="/login" 
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 backdrop-blur-sm text-primary hover:text-white hover:bg-primary border border-primary/20 hover:border-primary rounded-xl font-medium text-sm transition-all duration-300 shadow-sm hover:shadow-lg group"
        >
          <FiLogIn className="text-base group-hover:translate-x-0.5 transition-transform" />
          <span>Sign In</span>
        </Link>
      </header>

      <main className="flex-grow container mx-auto px-4 py-4 flex flex-col items-center">
        
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary-800 to-secondary-600"
          >
            Verify Certificates Instantly
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-neutral-600 leading-relaxed"
          >
            Ensure the authenticity of Horseed Academy documents with our secure verification system.
          </motion.p>
        </div>

        {/* Search Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-xl bg-white rounded-2xl shadow-xl shadow-primary/5 border border-neutral-100 p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label htmlFor="certificateCode" className="label text-neutral-600">
                Certificate Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="certificateCode"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="code"
                  className="input pl-11 text-lg font-medium tracking-wide"
                />
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-xl" />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading || !code}
              className="w-full btn btn-primary btn-lg group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isLoading ? 'Verifying...' : 'Verify Document'}
              </span>
            </button>
          </form>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && !studentData && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-8 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 border border-red-100"
            >
              <FiAlertCircle className="text-xl flex-shrink-0" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}

          {studentData && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-4xl mt-16"
            >
              <div className="bg-white rounded-2xl shadow-2xl shadow-neutral-200/50 border border-neutral-100 overflow-hidden">
                {/* Result Header */}
                <div className="bg-primary-50/50 p-8 border-b border-primary-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-2 text-success mb-2">
                        <FiCheckCircle className="text-xl" />
                        <span className="font-bold uppercase tracking-wider text-sm">Student Record Found</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold text-primary-900">{studentData.studentName}</h2>
                      <p className="text-neutral-500 mt-1">ID: {studentData.studentId}</p>
                      {studentData.department && (
                        <p className="text-neutral-600 mt-1 text-sm">Department: {studentData.department}</p>
                      )}
                    </div>
                    
                    {/* Status Badge */}
                    <div className="flex flex-col items-start md:items-end gap-2">
                      <span className={`px-4 py-2 rounded-full text-sm font-bold border ${
                        studentData.status === 'Graduated' 
                          ? 'bg-green-50 text-green-700 border-green-200' 
                          : studentData.status === 'Active'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-orange-50 text-orange-700 border-orange-200'
                      }`}>
                        {studentData.status}
                      </span>
                      {studentData.graduationDate && (
                        <p className="text-xs text-neutral-500">
                          Graduated: {new Date(studentData.graduationDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Document Tabs - Only show if graduated */}
                  {studentData.status === 'Graduated' && studentData.graduationDate && (
                    <div className="flex bg-white p-1 rounded-lg border border-neutral-200 shadow-sm mt-6">
                      <button
                        onClick={() => loadPdf('certificate')}
                        className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${
                          activeTab === 'certificate'
                            ? 'bg-primary text-white shadow-md'
                            : 'text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        Certificate
                      </button>
                      <button
                        onClick={() => loadPdf('transcript')}
                        className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${
                          activeTab === 'transcript'
                            ? 'bg-primary text-white shadow-md'
                            : 'text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        Transcript
                      </button>
                    </div>
                  )}
                </div>

                {/* Document Viewer or Status Message */}
                <div className="p-8 bg-neutral-50/50 min-h-[400px]">
                  {studentData.status !== 'Graduated' || !studentData.graduationDate ? (
                    // Student not graduated - show info message
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                        <FiFileText className="text-4xl text-blue-600" />
                      </div>
                      <h3 className="text-xl font-bold text-neutral-800 mb-3">Documents Not Yet Available</h3>
                      <p className="text-neutral-600 max-w-md leading-relaxed">
                        This student is currently <span className="font-semibold text-primary">{studentData.status}</span>. 
                        Official certificates and transcripts will be available upon graduation.
                      </p>
                      {studentData.status === 'Active' && (
                        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                          <p className="text-sm text-blue-800">
                            <strong>Note:</strong> The student record has been verified and is authentic. 
                            Documents will be generated automatically after graduation.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    // Student graduated - show documents
                    <>
                      {pdfLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-neutral-500 gap-4">
                          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
                          <p>Retrieving secure document...</p>
                        </div>
                      ) : error ? (
                        <div className="flex flex-col items-center justify-center h-64 text-neutral-400 gap-2">
                          <FiFileText className="text-4xl opacity-50" />
                          <p>{error}</p>
                        </div>
                      ) : pdfDocument ? (
                        <div className="space-y-8">
                          <PdfRenderer pdfDocument={pdfDocument} />
                          
                          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 border-t border-neutral-200">
                            <button onClick={handleDownloadPdf} className="btn btn-primary gap-2">
                              <FiDownload /> Download PDF
                            </button>
                            <button onClick={handleDownloadJpg} className="btn btn-outline gap-2">
                              <FiDownload /> Download Image
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <footer className="py-2 text-center text-neutral-400 text-sm">
        <p>© {new Date().getFullYear()} Horseed Academy. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default VerifyPage;