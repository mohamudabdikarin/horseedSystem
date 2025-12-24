import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaDownload, FaCertificate, FaFileAlt, FaEye } from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';
import { FaCertificate, FaFileAlt, FaDownload, FaLock, FaInfoCircle, FaCheckCircle, FaEye } from 'react-icons/fa';
import { toast } from 'sonner';

const Documents = () => {
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloading, setDownloading] = useState({ certificate: false, transcript: false });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchStudentData(token);
  }, [navigate]);

  const fetchStudentData = async (token) => {
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.PROFILE, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudent(response.data.student);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('studentToken');
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    const token = localStorage.getItem('studentToken');
    setDownloading({ ...downloading, certificate: true });
    
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.CERTIFICATE, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `certificate_${student.certificateCode}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Certificate not available yet');
    } finally {
      setDownloading({ ...downloading, certificate: false });
    }
  };

  const handleDownloadTranscript = async () => {
    const token = localStorage.getItem('studentToken');
    setDownloading({ ...downloading, transcript: true });
    
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.TRANSCRIPT, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
        timeout: 30000 // 30 second timeout
      });
      
      // Check if we actually got a PDF
      if (response.data.size === 0) {
        throw new Error('Empty PDF received');
      }
      
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `transcript_${student.studentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Transcript downloaded successfully!');
    } catch (err) {
      console.error('Transcript download error:', err);
      
      if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
        toast.error('Transcript generation is taking too long. Please try again.');
      } else if (err.response?.status === 404) {
        toast.error('Transcript not available yet. You may not have grades recorded.');
      } else if (err.response?.status === 500) {
        toast.error('Server error generating transcript. Please try again later.');
      } else {
        toast.error(err.response?.data?.message || 'Transcript not available yet');
      }
    } finally {
      setDownloading({ ...downloading, transcript: false });
    }
  };

  const handleViewTranscript = async () => {
    const token = localStorage.getItem('studentToken');
    setDownloading({ ...downloading, transcript: true });
    
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.TRANSCRIPT, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
        timeout: 30000 // 30 second timeout
      });
      
      // Check if we actually got a PDF
      if (response.data.size === 0) {
        throw new Error('Empty PDF received');
      }
      
      // Create blob URL and try to open in new tab
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Try to open in new tab
      const newWindow = window.open(url, '_blank');
      
      // Check if pop-up was blocked
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        // Pop-up blocked, fallback to download
        window.URL.revokeObjectURL(url);
        
        // Create download link as fallback
        const link = document.createElement('a');
        link.href = url;
        link.download = `transcript_${student.studentId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Pop-up blocked. Transcript downloaded instead.');
      } else {
        // Successfully opened in new tab
        toast.success('Transcript opened in new tab');
        
        // Clean up the blob URL after a delay
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);
      }
      
    } catch (err) {
      console.error('Transcript view error:', err);
      
      if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
        toast.error('Transcript generation is taking too long. Please try again.');
      } else if (err.response?.status === 404) {
        toast.error('Transcript not available yet. You may not have grades recorded.');
      } else if (err.response?.status === 500) {
        toast.error('Server error generating transcript. Please try again later.');
      } else {
        toast.error(err.response?.data?.message || 'Transcript not available yet');
      }
    } finally {
      setDownloading({ ...downloading, transcript: false });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading documents...</p>
        </div>
      </div>
    );
  }

  const isGraduated = student?.status === 'Graduated' && student?.certificateCode;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-800">Documents</h1>
        <p className="text-neutral-500 mt-2">Download your official academic documents.</p>
      </div>

      {/* Status Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
            <FaInfoCircle className="text-primary" />
          </div>
          <h2 className="text-xl font-bold text-neutral-800">Document Status</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-neutral-50 p-4 rounded-lg">
            <p className="text-neutral-500 text-sm mb-2 font-medium">Academic Status</p>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-bold border ${
                student?.status === 'Graduated' ? 'bg-green-50 text-green-700 border-green-100' : 
                student?.status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                'bg-red-50 text-red-700 border-red-100'
              }`}>
                {student?.status}
              </span>
              {student?.status === 'Graduated' && <FaCheckCircle className="text-green-500" />}
            </div>
          </div>
          
          <div className="bg-neutral-50 p-4 rounded-lg">
            <p className="text-neutral-500 text-sm mb-2 font-medium">Certificate Code</p>
            <p className="font-bold text-neutral-800 font-mono text-lg">
              {student?.certificateCode || <span className="text-neutral-400 font-sans text-base">Not Available</span>}
            </p>
          </div>
          
          <div className="bg-neutral-50 p-4 rounded-lg">
            <p className="text-neutral-500 text-sm mb-2 font-medium">Graduation Date</p>
            <p className="font-bold text-neutral-800">
              {student?.graduationDate ? new Date(student.graduationDate).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              }) : <span className="text-neutral-400 font-normal">N/A</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Certificate Card */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow">
          <div className={`h-2 ${isGraduated ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-neutral-200'}`}></div>
          <div className="p-6">
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                isGraduated ? 'bg-green-50' : 'bg-neutral-50'
              }`}>
                <FaCertificate className={`text-3xl ${
                  isGraduated ? 'text-green-600' : 'text-neutral-300'
                }`} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-800">Certificate</h3>
                <p className="text-sm text-neutral-500">Official graduation certificate</p>
              </div>
            </div>

            {isGraduated ? (
              <button
                onClick={handleDownloadCertificate}
                disabled={downloading.certificate}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading.certificate ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <FaDownload />
                    Download Certificate
                  </>
                )}
              </button>
            ) : (
              <div className="flex items-center justify-center gap-2 px-6 py-3 bg-neutral-100 text-neutral-500 font-medium rounded-lg border border-neutral-200">
                <FaLock />
                Not Available Yet
              </div>
            )}
          </div>
        </div>

        {/* Transcript Card */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow">
          <div className="h-2 bg-gradient-to-r from-blue-400 to-blue-600"></div>
          <div className="p-6">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-blue-50">
                <FaFileAlt className="text-3xl text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-800">Transcript</h3>
                <p className="text-sm text-neutral-500">Academic transcript</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleViewTranscript}
                disabled={downloading.transcript}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading.transcript ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-700 border-t-transparent"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <FaEye />
                    View
                  </>
                )}
              </button>
              
              <button
                onClick={handleDownloadTranscript}
                disabled={downloading.transcript}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading.transcript ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <FaDownload />
                    Download
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info Message */}
      {!isGraduated && (
        <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaInfoCircle className="text-blue-600 text-lg" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-blue-900 mb-2">Certificate Not Yet Available</h3>
              <p className="text-blue-800 text-sm leading-relaxed">
                Your official certificate will become available once you have graduated and received your certificate code.
                Your transcript is available for download and shows your current academic progress.
                If you believe you should have access to your certificate, please contact the administration office for assistance.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
