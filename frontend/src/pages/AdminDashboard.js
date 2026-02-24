import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  LogOut,
  Menu,
  X,
  PanelTop,
  Share2,
  Grid3X3,
  FileImage,
  MessageSquareQuote,
  Building2,
  Phone,
  LayoutGrid,
  MessageSquare,
  Wrench,
  SeparatorHorizontal
} from 'lucide-react';
import DashboardHome from '../components/admin/DashboardHome';
import HeaderBarManagement from '../components/admin/HeaderBarManagement';
import SocialMediaManagement from '../components/admin/SocialMediaManagement';
import MaterialGridsManagement from '../components/admin/MaterialGridsManagement';
import DescriptionBoxesManagement from '../components/admin/DescriptionBoxesManagement';
import TestimonialsManagement from '../components/admin/TestimonialsManagement';
import BrandLogosManagement from '../components/admin/BrandLogosManagement';
import ContactUsManagement from '../components/admin/ContactUsManagement';
import FooterBoxManagement from '../components/admin/FooterBoxManagement';
import CustomerEnquiriesManagement from '../components/admin/CustomerEnquiriesManagement';
import ElectricianRegistrationsManagement from '../components/admin/ElectricianRegistrationsManagement';
import SpacingManagement from '../components/admin/SpacingManagement';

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
    { path: '/admin/header-bar', icon: <PanelTop className="w-5 h-5" />, label: '1. Header Bar' },
    { path: '/admin/social-media', icon: <Share2 className="w-5 h-5" />, label: '2. Social Media' },
    { path: '/admin/material-grids', icon: <Grid3X3 className="w-5 h-5" />, label: '3-4. Material Grids' },
    { path: '/admin/description-boxes', icon: <FileImage className="w-5 h-5" />, label: '5-6-8. Descriptions' },
    { path: '/admin/testimonials', icon: <MessageSquareQuote className="w-5 h-5" />, label: '7. Testimonials' },
    { path: '/admin/brand-logos', icon: <Building2 className="w-5 h-5" />, label: '9. Brand Logos' },
    { path: '/admin/customer-enquiries', icon: <MessageSquare className="w-5 h-5" />, label: '10. Customer Enquiries' },
    { path: '/admin/electrician-registrations', icon: <Wrench className="w-5 h-5" />, label: '11. Electrician Reg.' },
    { path: '/admin/contact-us', icon: <Phone className="w-5 h-5" />, label: '12. Contact Us' },
    { path: '/admin/footer-box', icon: <LayoutGrid className="w-5 h-5" />, label: '13. Footer Box' },
    { path: '/admin/spacing', icon: <SeparatorHorizontal className="w-5 h-5" />, label: 'Spacing' },
  ];

  return (
    <div className="min-h-screen bg-blue-950 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:block w-64 bg-blue-900 border-r border-cyan-400/20">
        <div className="p-4 border-b border-cyan-400/20">
          <h1 className="text-xl font-bold text-cyan-400">Admin Panel</h1>
          <p className="text-gray-400 text-sm">ShriRam Enterprises</p>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                  isActive 
                    ? 'bg-cyan-500 text-blue-950' 
                    : 'text-gray-300 hover:bg-blue-800'
                }`
              }
            >
              {item.icon}
              <span className="text-sm">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-500/20 rounded-lg transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-blue-900 border-b border-cyan-400/20 z-50">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-lg font-bold text-cyan-400">Admin Panel</h1>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-white">
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-blue-950/90 z-40 pt-16">
          <nav className="p-4 space-y-1">
            {menuItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                    isActive 
                      ? 'bg-cyan-500 text-blue-950' 
                      : 'text-gray-300 hover:bg-blue-800'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-500/20 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-0 pt-16 md:pt-0">
        <div className="p-6">
          <Routes>
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="header-bar" element={<HeaderBarManagement />} />
            <Route path="social-media" element={<SocialMediaManagement />} />
            <Route path="material-grids" element={<MaterialGridsManagement />} />
            <Route path="description-boxes" element={<DescriptionBoxesManagement />} />
            <Route path="testimonials" element={<TestimonialsManagement />} />
            <Route path="brand-logos" element={<BrandLogosManagement />} />
            <Route path="customer-enquiries" element={<CustomerEnquiriesManagement />} />
            <Route path="electrician-registrations" element={<ElectricianRegistrationsManagement />} />
            <Route path="contact-us" element={<ContactUsManagement />} />
            <Route path="footer-box" element={<FooterBoxManagement />} />
            <Route path="spacing" element={<SpacingManagement />} />
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
