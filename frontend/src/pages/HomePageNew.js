import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Youtube, Instagram, Facebook, ChevronLeft, ChevronRight } from 'lucide-react';
import EnquiryForm from '../components/EnquiryForm';
import ElectricianModalNew from '../components/ElectricianModalNew';

function HomePageNew() {
  const [content, setContent] = useState(null);
  const [gridBoxes, setGridBoxes] = useState({ left: [], right: [] });
  const [brands, setBrands] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [showElectricianModal, setShowElectricianModal] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      setTestimonialIndex(prev => (prev + 1) % Math.max(1, testimonials.length));
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const fetchData = async () => {
    try {
      const [contentRes, gridRes, brandsRes, testimonialsRes] = await Promise.all([
        axiosInstance.get('/content'),
        axiosInstance.get('/gridboxes'),
        axiosInstance.get('/brands'),
        axiosInstance.get('/testimonials')
      ]);
      
      setContent(contentRes.data);
      
      const leftBoxes = gridRes.data.filter(b => b.position === 'left').sort((a, b) => a.order - b.order);
      const rightBoxes = gridRes.data.filter(b => b.position === 'right').sort((a, b) => a.order - b.order);
      setGridBoxes({ left: leftBoxes, right: rightBoxes });
      
      setBrands(brandsRes.data);
      setTestimonials(testimonialsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  if (!content) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading...</div>
      </div>
    );
  }

  const centerModuleFontSize = content.center_module_size || 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-950">
      {/* Decorative floating bulbs */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '0s' }}></div>
      <div className="absolute top-40 right-20 w-32 h-32 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '1s' }}></div>
      <div className="absolute bottom-40 left-1/4 w-24 h-24 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '2s' }}></div>

      <div className="relative">
        {/* Module 1 - Logo Box (Top Center) */}
        <div className="pt-8 pb-6 flex justify-center" data-testid="module-1-logo-box">
          {content.logo_base64 ? (
            <img src={content.logo_base64} alt="ShriRam Enterprises" className="h-32 w-auto" />
          ) : (
            <div className="flex items-center space-x-4">
              <div className="w-24 h-24 bg-cyan-400 rounded-full flex items-center justify-center">
                <svg className="w-16 h-16 text-blue-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">ShriRam Enterprises</h1>
                <p className="text-xl text-cyan-400">The Electrical Super Market</p>
              </div>
            </div>
          )}
        </div>

        {/* Social Media Box - Top Right */}
        <div className="fixed top-40 right-8 z-40 bg-blue-900/90 backdrop-blur-sm border-2 border-cyan-400/50 rounded-xl p-4 flex flex-col space-y-4" data-testid="social-media-box">
          {content.youtube_link && (
            <a href={content.youtube_link} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110">
              <Youtube className="w-6 h-6" />
            </a>
          )}
          {content.instagram_link && (
            <a href={content.instagram_link} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110">
              <Instagram className="w-6 h-6" />
            </a>
          )}
          {content.facebook_link && (
            <a href={content.facebook_link} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110">
              <Facebook className="w-6 h-6" />
            </a>
          )}
          <button
            onClick={() => setShowElectricianModal(true)}
            className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-blue-950 hover:bg-cyan-400 transition transform hover:scale-110 font-bold text-xs"
            data-testid="electrician-register-btn"
          >
            REG
          </button>
        </div>

        {/* Main Content Area with Grid Boxes */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-12 gap-6">
            {/* Left Grid Boxes */}
            <div className="col-span-12 lg:col-span-2 space-y-4" data-testid="left-grid-boxes">
              {gridBoxes.left.map((box, idx) => (
                <div key={box.id} className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-xl p-4 aspect-square hover:border-cyan-400 transition">
                  <img src={box.image_base64} alt={`Left ${idx + 1}`} className="w-full h-full object-cover rounded-lg" />
                </div>
              ))}
              {gridBoxes.left.length === 0 && (
                <div className="text-center text-gray-500 py-8">No images</div>
              )}
            </div>

            {/* Center Module (Module 2) */}
            <div className="col-span-12 lg:col-span-8" data-testid="module-2-center">
              <div className="bg-blue-800/50 backdrop-blur-sm border-2 border-cyan-400/50 rounded-2xl p-8 mb-6">
                <p 
                  className="text-white leading-relaxed text-justify"
                  style={{ fontSize: `${centerModuleFontSize}%` }}
                >
                  {content.center_module_text}
                </p>
              </div>

              {/* Small Text Box Below Module 2 */}
              {content.small_text_box && (
                <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4 mb-6 text-left" data-testid="small-text-box">
                  <p className="text-gray-300 text-sm">{content.small_text_box}</p>
                </div>
              )}

              {/* Testimonial Box - Horizontal Revolving */}
              {testimonials.length > 0 && (
                <div className="relative bg-gradient-to-r from-blue-900 to-blue-800 border-2 border-cyan-400/50 rounded-2xl p-8 mb-6 h-48" data-testid="testimonial-box">
                  <div className="text-center">
                    <div className="mb-4">
                      <p className="text-yellow-400 text-2xl">{'⭐'.repeat(testimonials[testimonialIndex]?.rating || 5)}</p>
                    </div>
                    <p className="text-white text-lg italic mb-4">"{testimonials[testimonialIndex]?.review_text}"</p>
                    <p className="text-cyan-400 font-semibold">- {testimonials[testimonialIndex]?.customer_name}</p>
                  </div>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {testimonials.map((_, idx) => (
                      <div key={idx} className={`w-2 h-2 rounded-full ${idx === testimonialIndex ? 'bg-cyan-400' : 'bg-gray-500'}`}></div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dealership Logos Grid - 10x3 */}
              {brands.length > 0 && (
                <div className="bg-blue-900/50 border-2 border-cyan-400/50 rounded-2xl p-8 mb-6" data-testid="dealership-logos-grid">
                  <h2 className="text-3xl font-bold text-center text-white mb-2">EXTRAORDINARY RANGE</h2>
                  <p className="text-2xl font-bold text-center gradient-text mb-6">EXTRA ORDINARY PRICES</p>
                  <div className="grid grid-cols-5 md:grid-cols-10 gap-4">
                    {brands.slice(0, 30).map((brand) => (
                      <div key={brand.id} className="bg-white rounded-lg p-2 hover:shadow-lg hover:shadow-cyan-400/50 transition transform hover:scale-105">
                        <img src={brand.logo_base64} alt={brand.name} className="w-full h-16 object-contain" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Grid Boxes */}
            <div className="col-span-12 lg:col-span-2 space-y-4" data-testid="right-grid-boxes">
              {gridBoxes.right.map((box, idx) => (
                <div key={box.id} className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-xl p-4 aspect-square hover:border-cyan-400 transition">
                  <img src={box.image_base64} alt={`Right ${idx + 1}`} className="w-full h-full object-cover rounded-lg" />
                </div>
              ))}
              {gridBoxes.right.length === 0 && (
                <div className="text-center text-gray-500 py-8">No images</div>
              )}
            </div>
          </div>
        </div>

        {/* Enquiry Form */}
        <EnquiryForm />

        {/* Bottom Box */}
        {content.bottom_box_image && (
          <div className="w-full" data-testid="bottom-box">
            <img src={content.bottom_box_image} alt="Bottom" className="w-full h-auto" />
          </div>
        )}

        {/* Footer */}
        <footer className="bg-blue-900 border-t border-cyan-400/20 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-8 text-center md:text-left">
              <div>
                <h3 className="text-white font-bold text-lg mb-2">ShriRam Enterprises</h3>
                <p className="text-cyan-400 text-sm">The Electrical Super Market</p>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg mb-2">Contact Us</h3>
                <p className="text-gray-300 text-sm">{content.contact_phone}</p>
                <p className="text-gray-300 text-sm">{content.contact_email}</p>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg mb-2">Address</h3>
                <p className="text-gray-300 text-sm">{content.contact_address}</p>
              </div>
            </div>
            <div className="text-center text-gray-400 text-sm mt-8">
              © {new Date().getFullYear()} ShriRam Enterprises. All rights reserved.
            </div>
          </div>
        </footer>
      </div>

      {/* Electrician Modal */}
      {showElectricianModal && (
        <ElectricianModalNew onClose={() => setShowElectricianModal(false)} />
      )}
    </div>
  );
}

export default HomePageNew;
