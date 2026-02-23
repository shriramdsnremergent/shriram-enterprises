import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Facebook, Instagram, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';

// Carousel Box Component - rotates through 3 images
function CarouselBox({ images }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (images && images.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % images.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [images]);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-24 bg-blue-800/30 border border-dashed border-cyan-400/30 rounded-lg flex items-center justify-center">
        <span className="text-gray-500 text-xs">No images</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-24 overflow-hidden rounded-lg border-2 border-cyan-400/50">
      {images.map((img, index) => (
        <img
          key={index}
          src={img.image_base64}
          alt={`Slide ${index + 1}`}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      {images.length > 1 && (
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {images.map((_, index) => (
            <div
              key={index}
              className={`w-1.5 h-1.5 rounded-full ${
                index === currentIndex ? 'bg-cyan-400' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HomePageFixed() {
  const [headerImage, setHeaderImage] = useState(null);
  const [socialLinks, setSocialLinks] = useState(null);
  const [gridImages, setGridImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [headerRes, socialRes, gridsRes] = await Promise.all([
        axiosInstance.get('/header-bar'),
        axiosInstance.get('/social-media'),
        axiosInstance.get('/material-grids')
      ]);
      setHeaderImage(headerRes.data.image_base64 || null);
      setSocialLinks(socialRes.data);
      setGridImages(gridsRes.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  // Get images for a specific box
  const getBoxImages = (gridNumber, boxNumber) => {
    return gridImages
      .filter(img => img.grid_number === gridNumber && img.box_number === boxNumber)
      .sort((a, b) => a.slot_number - b.slot_number);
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

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* MODULE 3 & 4: Material Grids Layout */}
        <div className="flex gap-6">
          {/* MODULE 3: Material Grid 1 - Left (6 boxes stacked vertically) */}
          <div className="w-32 flex-shrink-0 space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <CarouselBox key={boxNumber} images={getBoxImages(1, boxNumber)} />
            ))}
          </div>

          {/* Center area - for future modules */}
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <p>Module 1: Header Bar ✓</p>
              <p>Module 2: Social Media ✓</p>
              <p>Module 3: Material Grid 1 ✓</p>
              <p>Module 4: Material Grid 2 ✓</p>
              <p className="mt-4">Module 5 (Description) will appear here</p>
            </div>
          </div>

          {/* MODULE 4: Material Grid 2 - Right (6 boxes stacked vertically) */}
          <div className="w-32 flex-shrink-0 space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <CarouselBox key={boxNumber} images={getBoxImages(2, boxNumber)} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default HomePageFixed;
