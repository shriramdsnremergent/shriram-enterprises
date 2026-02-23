import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Facebook, Instagram, MessageCircle } from 'lucide-react';

function HomePageFixed() {
  const [headerImage, setHeaderImage] = useState(null);
  const [socialLinks, setSocialLinks] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [headerRes, socialRes] = await Promise.all([
        axiosInstance.get('/header-bar'),
        axiosInstance.get('/social-media')
      ]);
      setHeaderImage(headerRes.data.image_base64 || null);
      setSocialLinks(socialRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-950">
      {/* MODULE 1: Header Bar - Sticky */}
      <header className="sticky top-0 z-50 bg-blue-900 border-b border-cyan-400/30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Left spacer */}
            <div className="w-32"></div>
            
            {/* Center - Header Image */}
            <div className="flex-1 flex justify-center">
              {headerImage ? (
                <img 
                  src={headerImage} 
                  alt="Header" 
                  className="h-20 w-auto object-contain"
                />
              ) : (
                <span className="text-gray-500">Upload Header Image</span>
              )}
            </div>
            
            {/* MODULE 2: Social Media - Right side (Vertical) */}
            <div className="w-32 flex flex-col items-end space-y-2">
              {socialLinks?.facebook_link && (
                <a 
                  href={socialLinks.facebook_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {socialLinks?.instagram_link && (
                <a 
                  href={socialLinks.instagram_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:from-purple-400 hover:to-pink-400 transition"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {socialLinks?.whatsapp_link && (
                <a 
                  href={socialLinks.whatsapp_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-400 transition"
                >
                  <MessageCircle className="w-5 h-5" />
                </a>
              )}
              {!socialLinks?.facebook_link && !socialLinks?.instagram_link && !socialLinks?.whatsapp_link && (
                <span className="text-gray-500 text-xs">Add links</span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Rest of the page - Modules will be added here */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center text-gray-500">
          <p>Module 1: Header Bar ✓</p>
          <p>Module 2: Social Media ✓</p>
          <p className="mt-4">Next modules will appear here</p>
        </div>
      </main>
    </div>
  );
}

export default HomePageFixed;
