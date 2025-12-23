import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import StudentSidebar from '../components/StudentSidebar';
import { FaBars } from 'react-icons/fa';

const StudentLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Get student data from localStorage
  const studentData = JSON.parse(localStorage.getItem('studentData') || '{}');
  
  // Create initials from student name
  const getInitials = (name) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const initials = getInitials(studentData.name);

  const handleLogout = () => {
    localStorage.removeItem('studentToken');
    localStorage.removeItem('studentData');
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen bg-[#F8F9FB]">
      <StudentSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] h-14 flex items-center justify-between px-6 border-b border-neutral-100 z-10">
          
          {/* Hamburger Menu (Mobile Only) */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-[#6B7280] lg:hidden hover:text-primary transition-colors"
          >
            <FaBars size={20} />
          </button>

          {/* Welcome Message */}
          <div className="hidden md:block">
            <h2 className="text-[15px] font-semibold text-[#1F2937]">
              Welcome back, <span className="text-primary">{studentData.name?.split(' ')[0] || 'Student'}</span>!
            </h2>
          </div>
          
          {/* Profile Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-white text-[13px] font-bold shadow-[0_2px_8px_rgba(39,76,119,0.25)] hover:bg-primary-700 transition-colors"
            >
              {initials}
            </button>

            {/* Dropdown Content */}
            {isDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-neutral-100 z-50"
                onMouseLeave={() => setIsDropdownOpen(false)}
              >
                <div className="p-4 border-b border-neutral-100">
                  <p className="text-[14px] font-semibold text-[#1F2937] truncate">{studentData.name}</p>
                  <p className="text-[13px] text-[#6B7280]">{studentData.studentId}</p>
                  <p className="text-[11px] text-primary font-semibold mt-1 uppercase tracking-wide">{studentData.department?.name}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 rounded-lg text-[14px] text-red-500 hover:bg-red-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
          
        </header>

        {/* Scrollable content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#F8F9FB] p-6 lg:p-8 relative">
          {/* Subtle Grid Background */}
          <div className="absolute inset-0 -z-10 h-full w-full bg-grid-pattern-subtle opacity-50"></div>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
