import React, { useState } from 'react';
import { Youtube, Instagram, Facebook, Menu, X } from 'lucide-react';

function Navigation({ content, onElectricianClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-blue-900/95 backdrop-blur-sm sticky top-0 z-50 border-b border-cyan-400/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-cyan-400 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">ShriRam Enterprises</h1>
              <p className="text-xs text-cyan-400">The Electrical Super Market</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#home" className="text-white hover:text-cyan-400 transition">Home</a>
            <a href="#about" className="text-white hover:text-cyan-400 transition">About</a>
            <a href="#products" className="text-white hover:text-cyan-400 transition">Products</a>
            <a href="#contact" className="text-white hover:text-cyan-400 transition">Contact</a>
            <button
              onClick={onElectricianClick}
              className="bg-cyan-500 text-blue-950 px-4 py-2 rounded-lg font-semibold hover:bg-cyan-400 transition"
            >
              Register as Electrician
            </button>
          </div>

          {/* Social Links - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {content.youtube_link && (
              <a href={content.youtube_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                <Youtube className="w-5 h-5" />
              </a>
            )}
            {content.instagram_link && (
              <a href={content.instagram_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                <Instagram className="w-5 h-5" />
              </a>
            )}
            {content.facebook_link && (
              <a href={content.facebook_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                <Facebook className="w-5 h-5" />
              </a>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-cyan-400/20">
            <div className="flex flex-col space-y-4">
              <a href="#home" className="text-white hover:text-cyan-400 transition" onClick={() => setMobileMenuOpen(false)}>Home</a>
              <a href="#about" className="text-white hover:text-cyan-400 transition" onClick={() => setMobileMenuOpen(false)}>About</a>
              <a href="#products" className="text-white hover:text-cyan-400 transition" onClick={() => setMobileMenuOpen(false)}>Products</a>
              <a href="#contact" className="text-white hover:text-cyan-400 transition" onClick={() => setMobileMenuOpen(false)}>Contact</a>
              <button
                onClick={() => {
                  onElectricianClick();
                  setMobileMenuOpen(false);
                }}
                className="bg-cyan-500 text-blue-950 px-4 py-2 rounded-lg font-semibold hover:bg-cyan-400 transition text-left"
              >
                Register as Electrician
              </button>
              <div className="flex space-x-4 pt-2">
                {content.youtube_link && (
                  <a href={content.youtube_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                    <Youtube className="w-5 h-5" />
                  </a>
                )}
                {content.instagram_link && (
                  <a href={content.instagram_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {content.facebook_link && (
                  <a href={content.facebook_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition">
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
