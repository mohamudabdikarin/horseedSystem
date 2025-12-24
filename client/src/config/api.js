// API Configuration
const API_BASE_URL = import.meta.env.VITE_APP_BACKEND_URL || 'http://localhost:5001/api';

console.log('🔧 API_BASE_URL:', API_BASE_URL);

export default API_BASE_URL;

// Specific API endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/unified-login`,
    REGISTER: `${API_BASE_URL}/auth/register`,
  },
  
  // Student portal endpoints
  STUDENT: {
    PROFILE: `${API_BASE_URL}/student-portal/profile`,
    GRADES: `${API_BASE_URL}/student-portal/my-grades`,
    ATTENDANCE: `${API_BASE_URL}/student-portal/my-attendance`,
    CERTIFICATE: `${API_BASE_URL}/student-portal/my-certificate`,
    TRANSCRIPT: `${API_BASE_URL}/student-portal/my-transcript`,
    CHANGE_PASSWORD: `${API_BASE_URL}/student-portal/change-password`,
  },
  
  // Admin endpoints
  ADMIN: {
    DEPARTMENTS: `${API_BASE_URL}/departments`,
    ATTENDANCE: {
      DATE: (date) => {
        const url = `${API_BASE_URL}/attendance/date/${date}`;
        console.log('🎯 Generated attendance URL:', url);
        return url;
      },
      STATS: `${API_BASE_URL}/attendance/stats`,
      BULK_MARK: `${API_BASE_URL}/attendance/bulk-mark`,
    }
  },
  
  // Verification endpoints
  VERIFY: {
    BASE: `${API_BASE_URL}/verify`,
    CERTIFICATE: (code) => `${API_BASE_URL}/verify/certificate/${code}`,
    TRANSCRIPT: (code) => `${API_BASE_URL}/verify/transcript/${code}`,
  }
};

console.log('🔧 API_ENDPOINTS configured:', API_ENDPOINTS);