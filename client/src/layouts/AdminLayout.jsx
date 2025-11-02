import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext'; // <-- Import the useAuth hook

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, logout } = useAuth(); // <-- Get user data and logout function

  // Create initials from the user's email
  const getInitials = (email) => {
    if (!email) return '?';
    return email.substring(0, 2).toUpperCase();
  };

  const initials = getInitials(user?.email);

  return (
    <div className="flex h-screen bg-background-light">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="bg-background shadow-md h-16 flex items-center justify-between px-6 border-b border-accent-border z-10">
          
          {/* Hamburger Menu (Mobile Only) */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-text lg:hidden"
          >
            <FaBars size={24} />
          </button>

          {/* Spacer on the left */}
          <div className="lg:w-0"></div> 
          
          {/* --- NEW: Profile Dropdown Menu --- */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white font-bold"
            >
              {initials}
            </button>

            {/* Dropdown Content */}
            {isDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 bg-background rounded-lg shadow-xl border border-accent-border"
                onMouseLeave={() => setIsDropdownOpen(false)} // Close on mouse leave
              >
                <div className="p-4 border-b border-accent-border">
                  <p className="font-medium text-text">{user.email}</p>
                  <p className="text-sm text-text-secondary">{user.role}</p>
                </div>
                <div className="p-2">
                  <Link
                    to="/admin/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="block w-full text-left px-4 py-2 rounded-md text-text-secondary hover:bg-background-light"
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={logout}
                    className="block w-full text-left px-4 py-2 rounded-md text-accent-danger hover:bg-background-light"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* --- End Profile Menu --- */}
          
        </header>

        {/* Scrollable content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background-light p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;