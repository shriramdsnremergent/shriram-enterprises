import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function HomePageComplete() {
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [grid1, setGrid1] = useState({});
  const [grid2, setGrid2] = useState({});
  const [testimonials, setTestimonials] = useState([]);
  const [brands, setBrands] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (testimonials.length > 0) {
      const interval = setInterval(() => {
        setTestimonialIndex(prev => (prev + 4) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [testimonials]);

  const fetchData = async () => {
    try {
      const [contentRes, settingsRes, grid1Res, grid2Res, testimonialsRes, brandsRes] = await Promise.all([
        axiosInstance.get('/content'),
        axiosInstance.get('/settings'),
        axiosInstance.get('/material-grid/1'),
        axiosInstance.get('/material-grid/2'),
        axiosInstance.get('/testimonials'),
        axiosInstance.get('/brands')
      ]);
      
      setContent(contentRes.data);
      setSettings(settingsRes.data);
      
      // Organize grids by box
      const g1 = {};
      const g2 = {};
      grid1Res.data.forEach(item => {
        if (!g1[item.box_number]) g1[item.box_number] = [];
        g1[item.box_number].push(item);
      });
      grid2Res.data.forEach(item => {
        if (!g2[item.box_number]) g2[item.box_number] = [];
        g2[item.box_number].push(item);
      });
      
      setGrid1(g1);
      setGrid2(g2);
      setTestimonials(testimonialsRes.data);
      setBrands(brandsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="text-cyan-400 text-2xl">Loading ShriRam Enterprises...</div>
      </div>
    );
  }

  const MaterialGridBox = ({ boxImages }) => {
    const [currentImg, setCurrentImg] = useState(0);
    
    useEffect(() => {
      if (boxImages && boxImages.length > 1) {
        const interval = setInterval(() => {
          setCurrentImg(prev => (prev + 1) % boxImages.length);
        }, 3000);
        return () => clearInterval(interval);
      }
    }, [boxImages]);

    if (!boxImages || boxImages.length === 0) {
      return (
        <div className="bg-blue-800/30 border-2 border-dashed border-cyan-400/30 rounded-lg aspect-square flex items-center justify-center">
          <span className="text-gray-500 text-sm">No images</span>
        </div>
      );
    }

    return (
      <div className="relative bg-blue-800/50 border-2 border-cyan-400/50 rounded-lg aspect-square overflow-hidden group">
        <img 
          src={boxImages[currentImg].image_base64}
          alt={`Product ${currentImg + 1}`}
          className="w-full h-full object-cover"
        />
        {boxImages.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-blue-900/80 text-white text-xs px-2 py-1 rounded">
            {currentImg + 1}/{boxImages.length}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-950">
      {/* Logo Box - Sticky */}
      <header className="sticky top-0 z-50 bg-blue-900/95 backdrop-blur-sm border-b border-cyan-400/20 py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            {content?.logo_base64 ? (
              <img src={content.logo_base64} alt="ShriRam Enterprises" className="h-24 w-auto" />
            ) : (
              <div className="text-center">
                <h1 className="text-4xl font-bold text-white">ShriRam Enterprises</h1>
                <p className="text-xl text-cyan-400">The Electrical Super Market</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Material Grids + Description Box Layout */}
        <div className="grid lg:grid-cols-12 gap-6 mb-12">
          {/* Material Grid 1 (Left) */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {[0, 1, 2, 3, 4, 5].map(boxNum => (
                <MaterialGridBox key={boxNum} boxImages={grid1[boxNum]} />
              ))}
            </div>
          </div>

          {/* Description Box (Center) */}
          <div className="lg:col-span-8">
            <div className="bg-blue-800/50 backdrop-blur-sm border-2 border-cyan-400/50 rounded-2xl p-8">
              <p 
                className="text-white leading-relaxed text-center"
                style={{ fontSize: `${content?.description_font_size || 16}px`, fontFamily: content?.description_font_family || 'Inter' }}
              >
                {content?.description_text}
              </p>
            </div>
          </div>

          {/* Material Grid 2 (Right) */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {[0, 1, 2, 3, 4, 5].map(boxNum => (
                <MaterialGridBox key={boxNum} boxImages={grid2[boxNum]} />
              ))}
            </div>
          </div>
        </div>

        {/* Text Box 1 */}
        {content?.text_box_1 && (
          <div className="mb-8">
            <p className="text-gray-300 text-left">{content.text_box_1}</p>
          </div>
        )}

        {/* Testimonials Section */}
        {testimonials.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-center text-white mb-8">What Our Customers Say</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonials.slice(testimonialIndex, testimonialIndex + 4).map((testimonial, idx) => (
                <div key={testimonial.id} className="bg-blue-800/50 border border-cyan-400/30 rounded-2xl p-6 hover:border-cyan-400 transition">
                  {testimonial.image_base64 && (
                    <img src={testimonial.image_base64} alt={testimonial.customer_name} className="w-20 h-20 rounded-full mx-auto mb-4 object-cover" />
                  )}
                  <div className="text-center mb-3">
                    <p className="text-yellow-400">{'⭐'.repeat(testimonial.rating)}</p>
                  </div>
                  <p className="text-gray-200 text-sm italic mb-3 text-center">"{testimonial.review_text}"</p>
                  <p className="text-cyan-400 font-semibold text-center">- {testimonial.customer_name}</p>
                </div>
              ))}
            </div>
            {testimonials.length > 4 && (
              <div className="flex justify-center mt-4 space-x-2">
                {Array.from({ length: Math.ceil(testimonials.length / 4) }).map((_, idx) => (
                  <div key={idx} className={`w-2 h-2 rounded-full ${idx * 4 === testimonialIndex ? 'bg-cyan-400' : 'bg-gray-600'}`}></div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Text Box 2 */}
        {content?.text_box_2 && (
          <div className="mb-8">
            <p className="text-gray-300 text-center text-lg">{content.text_box_2}</p>
          </div>
        )}

        {/* Brand Logos Section */}
        {brands.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-center text-white mb-2">EXTRAORDINARY RANGE</h2>
            <p className="text-2xl font-bold text-center gradient-text mb-8">EXTRA ORDINARY PRICES</p>
            <div className="bg-blue-900/50 border-2 border-cyan-400/50 rounded-2xl p-8">
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {brands.map((brand) => (
                  <div key={brand.id} className="bg-white rounded-lg p-3 hover:shadow-lg hover:shadow-cyan-400/50 transition transform hover:scale-105">
                    <img src={brand.logo_base64} alt={brand.name} className="w-full h-16 object-contain" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Admin Link */}
        <div className="text-center mt-12 mb-8">
          <a 
            href="/admin/login" 
            className="inline-block bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-cyan-400 transition transform hover:scale-105"
          >
            Admin Panel →
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-blue-900 border-t border-cyan-400/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-300">
            <p className="mb-2"><strong>Contact:</strong> {settings?.whatsapp_number} | {settings?.notification_email}</p>
            <p className="text-gray-400 text-sm">© 2025 ShriRam Enterprises. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePageComplete;
