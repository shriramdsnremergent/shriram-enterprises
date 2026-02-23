import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';

function HomePageTemp() {
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [contentRes, settingsRes] = await Promise.all([
        axiosInstance.get('/content'),
        axiosInstance.get('/settings')
      ]);
      setContent(contentRes.data);
      setSettings(settingsRes.data);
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

  if (!content) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="text-red-400 text-xl">Error loading content. Please refresh.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-950">
      {/* Logo Box - Sticky */}
      <header className="sticky top-0 z-50 bg-blue-900/95 backdrop-blur-sm border-b border-cyan-400/20 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            {content.logo_base64 ? (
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
        {/* Description Box */}
        <section className="bg-blue-800/50 backdrop-blur-sm border-2 border-cyan-400/50 rounded-2xl p-8 mb-12">
          <p 
            className="text-white leading-relaxed text-center"
            style={{ fontSize: `${content.description_font_size || 16}px`, fontFamily: content.description_font_family || 'Inter' }}
          >
            {content.description_text}
          </p>
        </section>

        {/* Text Box 1 */}
        {content.text_box_1 && (
          <div className="mb-8">
            <p className="text-gray-300 text-center">{content.text_box_1}</p>
          </div>
        )}

        {/* Coming Soon Message */}
        <div className="bg-cyan-500/20 border-2 border-cyan-400 rounded-2xl p-12 text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">🚧 Building Your Complete Website</h2>
          <p className="text-gray-200 text-lg mb-6">
            Backend is ready with all features! Frontend development in progress.
          </p>
          <div className="grid md:grid-cols-2 gap-6 text-left max-w-3xl mx-auto">
            <div className="bg-blue-900/50 p-4 rounded-lg">
              <h3 className="text-cyan-400 font-bold mb-2">✅ Backend Complete:</h3>
              <ul className="text-gray-300 text-sm space-y-1">
                <li>• Material Grids (2 grids, 6 boxes each)</li>
                <li>• Testimonials (rotating carousel)</li>
                <li>• Brand Logos (expandable grid)</li>
                <li>• Customer Enquiry Form</li>
                <li>• Electrician Registration</li>
                <li>• WhatsApp Integration</li>
                <li>• Admin Panel APIs</li>
              </ul>
            </div>
            <div className="bg-blue-900/50 p-4 rounded-lg">
              <h3 className="text-yellow-400 font-bold mb-2">⏳ Building Now:</h3>
              <ul className="text-gray-300 text-sm space-y-1">
                <li>• Frontend Components</li>
                <li>• Social Media Box</li>
                <li>• Material Grid Display</li>
                <li>• Form Interfaces</li>
                <li>• Complete Admin Panel</li>
                <li>• END Boxes</li>
                <li>• Google Maps</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Settings Info */}
        {settings && (
          <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-6 text-center">
            <h3 className="text-white font-bold mb-4">Current Settings</h3>
            <div className="text-gray-300 space-y-2">
              <p><strong>WhatsApp:</strong> {settings.whatsapp_number}</p>
              <p><strong>Email:</strong> {settings.notification_email}</p>
            </div>
          </div>
        )}

        {/* Admin Link */}
        <div className="text-center mt-12">
          <a 
            href="/admin/login" 
            className="inline-block bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-cyan-400 transition transform hover:scale-105"
          >
            Go to Admin Panel →
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-blue-900 border-t border-cyan-400/20 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">© 2025 ShriRam Enterprises. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default HomePageTemp;
