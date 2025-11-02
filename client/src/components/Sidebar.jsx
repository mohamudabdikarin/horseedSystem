import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaBuilding, 
  FaBook, 
  FaSignOutAlt,
  FaUserShield // <-- New Icon
} from 'react-icons/fa';

// Reusable NavLink component
const SidebarLink = ({ to, icon, children }) => {
  const baseClasses = "flex items-center px-4 py-3 text-gray-200 transition-colors";
  const activeClasses = "bg-primary-dark text-white font-bold";
  const inactiveClasses = "hover:bg-primary hover:text-white";

  return (
    <NavLink
      to={to}
      end // Use 'end' to prevent parent routes from matching
      className={({ isActive }) =>
        `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`
      }
    >
      {icon}
      <span className="ml-3">{children}</span>
    </NavLink>
  );
};

const Sidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  
  // --- Read Role from localStorage ---
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole'); // Clear the role
    navigate('/admin/login');
  };

  return (
    <>
      {/* --- Main Sidebar (Static on LG, Sliding on Mobile) --- */}
      <div 
        className={`flex flex-col w-64 bg-slate-800 text-white h-full z-30
                    fixed lg:static lg:transform-none 
                    transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo/Header */}
        <div className="flex items-center justify-center h-16 border-b border-slate-700 px-4">
          <img src="/logo.png" alt="Horseed Logo" className="w-10 h-10 mr-2" />
          <h2 className="text-lg font-bold text-white">Horseed Academy</h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 space-y-2">
         <SidebarLink to="/admin/dashboard" icon={<FaTachometerAlt />} end> {/* <-- ADD 'end' PROP HERE */}
  Dashboard
</SidebarLink>
          <SidebarLink to="/admin/students" icon={<FaUsers />}>
            Students
          </SidebarLink>
          <SidebarLink to="/admin/departments" icon={<FaBuilding />}>
            Departments
          </SidebarLink>
          <SidebarLink to="/admin/courses" icon={<FaBook />}>
            Courses
          </SidebarLink>

          {/* --- CONDITIONAL SUPERADMIN LINK --- */}
          {userRole === 'SuperAdmin' && (
            <>
              <hr className="my-2 border-slate-700" />
              <SidebarLink to="/admin/manage-admins" icon={<FaUserShield />}>
                Manage Admins
              </SidebarLink>
            </>
          )}
          {/* ----------------------------------- */}

        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-gray-200 rounded-md hover:bg-accent-danger hover:text-white transition-colors"
          >
            <FaSignOutAlt />
            <span className="ml-3">Logout</span>
          </button>
        </div>
      </div>

      {/* --- Backdrop (Mobile Only) --- */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;