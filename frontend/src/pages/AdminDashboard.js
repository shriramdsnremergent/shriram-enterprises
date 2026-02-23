import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, NavLink } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Wrench, 
  MessageSquare, 
  Image as ImageIcon, 
  Newspaper,
  Settings,
  LogOut,
  Menu,
  X,
  Square
} from 'lucide-react';
import DashboardHome from '../components/admin/DashboardHome';
import SettingsManagement from '../components/admin/SettingsManagement';
import ContentManagementNew from '../components/admin/ContentManagementNew';
import EnquiryManagement from '../components/admin/EnquiryManagement';
import ElectricianManagement from '../components/admin/ElectricianManagement';
import TestimonialManagement from '../components/admin/TestimonialManagement';
import BlogManagement from '../components/admin/BlogManagement';
import BrandManagement from '../components/admin/BrandManagement';
import MaterialGridManagement from '../components/admin/MaterialGridManagement';
import DescriptionBoxManagement from '../components/admin/DescriptionBoxManagement';

function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { path: '/admin/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
    { path: '/admin/content', icon: <FileText className="w-5 h-5" />, label: 'Content' },
    { path: '/admin/description-box', icon: <Square className="w-5 h-5" />, label: 'Description Box' },
    { path: '/admin/material-grids', icon: <ImageIcon className="w-5 h-5" />, label: 'Material Grids' },
    { path: '/admin/enquiries', icon: <MessageSquare className="w-5 h-5" />, label: 'Enquiries' },
    { path: '/admin/electricians', icon: <Wrench className="w-5 h-5" />, label: 'Electricians' },
    { path: '/admin/testimonials', icon: <Users className="w-5 h-5" />, label: 'Testimonials' },
    { path: '/admin/blog', icon: <Newspaper className="w-5 h-5" />, label: 'Blog/News' },
    { path: '/admin/brands', icon: <ImageIcon className="w-5 h-5" />, label: 'Brand Logos' },
  ];

  return (
    <div className="min-h-screen bg-blue-950 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:block w-64 bg-blue-900 border-r border-cyan-400/20">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-cyan-400 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h2 className="text-white font-bold">Admin Panel</h2>
              <p className="text-cyan-400 text-xs">ShriRam Enterprises</p>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? 'bg-cyan-500 text-blue-950 font-semibold'
                      : 'text-gray-300 hover:bg-blue-800 hover:text-white'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/20 transition mt-8"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm">
          <aside className="w-64 bg-blue-900 h-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-cyan-400 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-white font-bold">Admin Panel</h2>
                    <p className="text-cyan-400 text-xs">ShriRam Enterprises</p>
                  </div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                        isActive
                          ? 'bg-cyan-500 text-blue-950 font-semibold'
                          : 'text-gray-300 hover:bg-blue-800 hover:text-white'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>

              <button
                onClick={() => {
                  handleLogout();
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/20 transition mt-8"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-blue-900 border-b border-cyan-400/20 p-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl md:text-2xl font-bold text-white">
              Dashboard
            </h1>
            <a href="/" className="text-cyan-400 hover:text-cyan-300 transition text-sm">
              View Website →
            </a>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          <Routes>
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="settings" element={<SettingsManagement />} />
            <Route path="content" element={<ContentManagementNew />} />
            <Route path="description-box" element={<DescriptionBoxManagement />} />
            <Route path="material-grids" element={<MaterialGridManagement />} />
            <Route path="enquiries" element={<EnquiryManagement />} />
            <Route path="electricians" element={<ElectricianManagement />} />
            <Route path="testimonials" element={<TestimonialManagement />} />
            <Route path="blog" element={<BlogManagement />} />
            <Route path="brands" element={<BrandManagement />} />
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
