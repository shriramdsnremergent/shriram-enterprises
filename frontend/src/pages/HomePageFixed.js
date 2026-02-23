import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';

function HomePageFixed() {
  const [headerImage, setHeaderImage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get('/header-bar');
      setHeaderImage(response.data.image_base64 || null);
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
          {headerImage ? (
            <img 
              src={headerImage} 
              alt="Header" 
              className="h-20 w-auto mx-auto object-contain"
            />
          ) : (
            <div className="h-20 flex items-center justify-center">
              <span className="text-gray-500">Upload Header Image from Admin Panel</span>
            </div>
          )}
        </div>
      </header>

      {/* Rest of the page - Modules will be added here */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center text-gray-500">
          <p>Module 1: Header Bar ✓</p>
          <p className="mt-2">Next modules will appear here</p>
        </div>
      </main>
    </div>
  );
}

export default HomePageFixed;
