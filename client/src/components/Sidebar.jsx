import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  MdDashboard,
  MdPeople,
  MdBusiness,
  MdMenuBook,
  MdExitToApp,
  MdAdminPanelSettings,
  MdChevronLeft,
  MdChevronRight,
  MdEventAvailable
} from 'react-icons/md';

// Reusable NavLink component
const SidebarLink = ({ to, icon, children, isCollapsed, onClick }) => {
  const baseClasses = "flex items-center px-5 py-3 mx-3 my-1 rounded-lg transition-all duration-300 font-medium relative group overflow-hidden";
  const activeClasses = "bg-primary-700 text-white shadow-md";
  const inactiveClasses = "text-primary-100 hover:bg-primary-800 hover:text-white";

  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) =>
        `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`
      }
    >
      <span className="text-xl flex-shrink-0">{icon}</span>
      <span className={`ml-3 transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 -translate-x-4 w-0' : 'opacity-100 translate-x-0'}`}>
        {children}
      </span>
      
      {/* Tooltip on hover when collapsed */}
      {isCollapsed && (
        <div className="absolute left-full ml-2 px-3 py-2 bg-neutral-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
          {children}
        </div>
      )}
    </NavLink>
  );
};

const Sidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole');
  const [isHovered, setIsHovered] = useState(false);
  
  // Always collapsed on desktop, expands on hover
  const shouldShowContent = isHovered;

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  // Function to close sidebar on mobile when navigation item is clicked
  const handleNavClick = () => {
    // Only close on mobile screens (lg breakpoint and below)
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* --- Main Sidebar --- */}
      <div 
        className={`flex flex-col bg-primary-900 text-white h-full z-30
                    fixed lg:static lg:transform-none 
                    transition-all duration-300 ease-in-out shadow-xl
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                    ${shouldShowContent ? 'lg:w-72' : 'lg:w-20'}
                    ${isOpen ? 'w-72' : 'w-20'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Logo/Header */}
        <div className="flex items-center justify-center lg:justify-start h-20 border-b border-primary-800 px-6 relative overflow-hidden">
          <div className="w-10 h-10 bg-primary-700 rounded-lg flex items-center justify-center shadow-inner flex-shrink-0">
            <span className="font-bold text-xl text-white">H</span>
          </div>
          <h2 className={`text-lg font-bold text-white tracking-wide ml-3 transition-all duration-300 whitespace-nowrap ${shouldShowContent || isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 w-0 overflow-hidden'}`}>
            Horseed Academy
          </h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
          {/* Dashboard - Available to all roles */}
          <SidebarLink to="/admin/dashboard" icon={<MdDashboard />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick} end>
            Dashboard
          </SidebarLink>
          
          {/* Attendance - Available to Admin, SuperAdmin, and AttendanceManager */}
          {['Admin', 'SuperAdmin', 'AttendanceManager'].includes(userRole) && (
            <SidebarLink to="/admin/attendance" icon={<MdEventAvailable />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick}>
              Attendance
            </SidebarLink>
          )}
          
          {/* Admin-only sections */}
          {['Admin', 'SuperAdmin'].includes(userRole) && (
            <>
              <SidebarLink to="/admin/students" icon={<MdPeople />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick}>
                Students
              </SidebarLink>
              <SidebarLink to="/admin/departments" icon={<MdBusiness />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick}>
                Departments
              </SidebarLink>
              <SidebarLink to="/admin/courses" icon={<MdMenuBook />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick}>
                Courses
              </SidebarLink>
            </>
          )}

          {/* --- CONDITIONAL SUPERADMIN LINK --- */}
          {userRole === 'SuperAdmin' && (
            <>
              <div className={`my-4 border-t border-primary-800 transition-all duration-300 ${shouldShowContent || isOpen ? 'mx-6' : 'mx-3'}`}></div>
              <p className={`px-6 mb-2 text-xs font-semibold text-primary-400 uppercase tracking-wider transition-all duration-300 overflow-hidden ${shouldShowContent || isOpen ? 'opacity-100 max-h-8' : 'opacity-0 max-h-0'}`}>
                Administration
              </p>
              <SidebarLink to="/admin/manage-admins" icon={<MdAdminPanelSettings />} isCollapsed={!shouldShowContent && !isOpen} onClick={handleNavClick}>
                Manage Admins
              </SidebarLink>
            </>
          )}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-primary-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-5 py-3 mx-2 text-primary-200 rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 font-medium relative group overflow-hidden"
          >
            <MdExitToApp className="text-xl flex-shrink-0" />
            <span className={`ml-3 transition-all duration-300 whitespace-nowrap ${shouldShowContent || isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 w-0 overflow-hidden'}`}>
              Logout
            </span>
            
            {/* Tooltip on hover when collapsed */}
            {!shouldShowContent && !isOpen && (
              <div className="absolute left-full ml-2 px-3 py-2 bg-neutral-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                Logout
              </div>
            )}
          </button>
        </div>
      </div>

      {/* --- Backdrop (Mobile Only) --- */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-20 bg-neutral-900/50 backdrop-blur-sm lg:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;