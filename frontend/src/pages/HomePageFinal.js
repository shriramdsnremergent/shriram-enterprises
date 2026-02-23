import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Youtube, Instagram, Facebook, X, Camera, Upload, User, Phone, Mail, MapPin } from 'lucide-react';

function HomePageFinal() {
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [grid1, setGrid1] = useState({});
  const [grid2, setGrid2] = useState({});
  const [testimonials, setTestimonials] = useState([]);
  const [brands, setBrands] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showElectricianModal, setShowElectricianModal] = useState(false);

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
      const [contentRes, settingsRes, grid1Res, grid2Res, testimonialsRes, brandsRes, socialRes] = await Promise.all([
        axiosInstance.get('/content'),
        axiosInstance.get('/settings'),
        axiosInstance.get('/material-grid/1'),
        axiosInstance.get('/material-grid/2'),
        axiosInstance.get('/testimonials'),
        axiosInstance.get('/brands'),
        axiosInstance.get('/social-media')
      ]);
      
      setContent(contentRes.data);
      setSettings(settingsRes.data);
      setSocialLinks(socialRes.data);
      
      // Organize grids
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
        <div className="text-cyan-400 text-2xl">Loading...</div>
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
      <div className="relative bg-blue-800/50 border-2 border-cyan-400/50 rounded-lg aspect-square overflow-hidden">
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

      {/* Social Media Box - Fixed Right */}
      {socialLinks.length > 0 && (
        <div className="fixed top-40 right-8 z-40 bg-blue-900/90 backdrop-blur-sm border-2 border-cyan-400/50 rounded-xl p-4 flex flex-col space-y-4">
          {socialLinks.map(link => {
            const Icon = link.platform === 'youtube' ? Youtube :
                       link.platform === 'instagram' ? Instagram :
                       link.platform === 'facebook' ? Facebook : null;
            
            return Icon ? (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" 
                 className="w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110">
                <Icon className="w-6 h-6" />
              </a>
            ) : null;
          })}
          <button
            onClick={() => setShowElectricianModal(true)}
            className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-blue-950 hover:bg-cyan-400 transition transform hover:scale-110 font-bold text-xs"
          >
            REG
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Material Grids Layout */}
        <div className="grid lg:grid-cols-12 gap-6 mb-12">
          {/* Material Grid 1 */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {[0, 1, 2, 3, 4, 5].map(boxNum => (
                <MaterialGridBox key={boxNum} boxImages={grid1[boxNum]} />
              ))}
            </div>
          </div>

          {/* Center - Empty Space */}
          <div className="lg:col-span-8"></div>

          {/* Material Grid 2 */}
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

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section className="mb-12">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonials.slice(testimonialIndex, testimonialIndex + 4).map((testimonial) => (
                <div key={testimonial.id} className="bg-blue-800/50 border border-cyan-400/30 rounded-2xl p-6">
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
          </section>
        )}

        {/* Text Box 2 */}
        {content?.text_box_2 && (
          <div className="mb-8">
            <p className="text-gray-300 text-center text-lg">{content.text_box_2}</p>
          </div>
        )}

        {/* Brand Logos */}
        {brands.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-center text-white mb-2">EXTRAORDINARY RANGE</h2>
            <p className="text-2xl font-bold text-center gradient-text mb-8">EXTRA ORDINARY PRICES</p>
            <div className="bg-blue-900/50 border-2 border-cyan-400/50 rounded-2xl p-8">
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {brands.map((brand) => (
                  <div key={brand.id} className="bg-white rounded-lg p-3">
                    <img src={brand.logo_base64} alt={brand.name} className="w-full h-16 object-contain" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Customer Enquiry Form */}
        <section id="enquiry" className="mb-12">
          <div className="bg-blue-800/50 backdrop-blur-sm border-2 border-cyan-400/50 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">Customer Enquiry Form</h2>
            <CustomerEnquiryForm settings={settings} />
          </div>
        </section>

        {/* Electrician Box */}
        <section className="mb-12">
          <div className="bg-blue-800/50 backdrop-blur-sm border-2 border-cyan-400/50 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">{content?.electrician_box_title || 'For Electricians'}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <button 
                onClick={() => setShowElectricianModal(true)}
                className="bg-cyan-500 text-blue-950 py-4 rounded-lg font-bold hover:bg-cyan-400 transition"
              >
                Electrician Registration
              </button>
              <div className="bg-blue-900/50 p-4 rounded-lg">
                <h3 className="font-bold text-white mb-2">Latest News & Updates</h3>
                <p className="text-gray-300 text-sm">Check back for updates</p>
              </div>
              <div className="bg-blue-900/50 p-4 rounded-lg">
                <h3 className="font-bold text-white mb-2">Meeting Updates</h3>
                <p className="text-gray-300 text-sm">No meetings scheduled</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Electrician Modal */}
      {showElectricianModal && (
        <ElectricianRegistrationModal onClose={() => setShowElectricianModal(false)} settings={settings} />
      )}

      {/* Footer */}
      <footer className="bg-blue-900 border-t border-cyan-400/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-300 mb-2">
            <strong>Contact:</strong> {settings?.whatsapp_number} | {settings?.notification_email}
          </p>
          <p className="text-gray-400 text-sm">© 2025 ShriRam Enterprises. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

// Customer Enquiry Form Component
function CustomerEnquiryForm({ settings }) {
  const [formData, setFormData] = useState({ name: '', age: '', location: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosInstance.post('/enquiries', formData);
      setMessage('✅ ' + response.data.message);
      if (response.data.whatsapp_link) {
        window.open(response.data.whatsapp_link, '_blank');
      }
      setFormData({ name: '', age: '', location: '', description: '' });
    } catch (error) {
      setMessage('❌ Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && (
        <div className="p-4 bg-blue-900/50 border border-cyan-400 rounded-lg text-white text-center">
          {message}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Name *"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
        />
        <input
          type="number"
          placeholder="Age"
          value={formData.age}
          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          className="px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
        />
      </div>
      <input
        type="text"
        placeholder="Location"
        value={formData.location}
        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
        className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
      />
      <textarea
        placeholder="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        rows="4"
        className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
      ></textarea>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-cyan-500 text-blue-950 py-3 rounded-lg font-bold hover:bg-cyan-400 transition"
      >
        {loading ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}

// Electrician Registration Modal
function ElectricianRegistrationModal({ onClose, settings }) {
  const [formData, setFormData] = useState({
    name: '', phone_number: '', photo_base64: '', age: '', experience: '',
    whatsapp_number: '', alternate_phone: '', residence_address: '', email: '', 
    instagram_id: '', facebook_id: ''
  });
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = React.useRef(null);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result);
        setFormData({ ...formData, photo_base64: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone_number || !formData.photo_base64) {
      setMessage('❌ Name, Phone Number, and Photo are mandatory!');
      return;
    }

    if (formData.phone_number.replace(/\D/g, '').length !== 10) {
      setMessage('❌ Phone number must be 10 digits!');
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      const response = await axiosInstance.post('/electricians/register', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setMessage('✅ ' + response.data.message);
      if (response.data.whatsapp_link) {
        window.open(response.data.whatsapp_link, '_blank');
      }
      setTimeout(() => onClose(), 3000);
    } catch (error) {
      setMessage('❌ Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-blue-900 border-2 border-cyan-400/50 rounded-2xl max-w-3xl w-full my-8 p-8 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-white hover:text-cyan-400">
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-white mb-6 text-center">Electrician Registration</h2>

        {message && (
          <div className="mb-6 p-4 bg-blue-800/50 border border-cyan-400 rounded-lg text-white text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Name *"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <input
            type="tel"
            placeholder="Phone Number (10 digits) *"
            value={formData.phone_number}
            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
            required
            className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          />

          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="tel"
              placeholder="WhatsApp Number"
              value={formData.whatsapp_number}
              onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="tel"
              placeholder="Alternate Phone"
              value={formData.alternate_phone}
              onChange={(e) => setFormData({ ...formData, alternate_phone: e.target.value })}
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <input
            type="text"
            placeholder="Experience (years)"
            value={formData.experience}
            onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          />

          <input
            type="text"
            placeholder="Residence Address"
            value={formData.residence_address}
            onChange={(e) => setFormData({ ...formData, residence_address: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          />

          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              placeholder="Instagram/Facebook ID"
              value={formData.instagram_id}
              onChange={(e) => setFormData({ ...formData, instagram_id: e.target.value })}
              className="px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Photo Upload */}
          <div className="border-2 border-dashed border-cyan-400/50 rounded-lg p-6 text-center">
            {photo ? (
              <div>
                <img src={photo} alt="Preview" className="w-32 h-32 object-cover rounded-lg mx-auto mb-4" />
                <button
                  type="button"
                  onClick={() => { setPhoto(null); setFormData({ ...formData, photo_base64: '' }); }}
                  className="text-red-400 hover:text-red-300"
                >
                  Remove Photo
                </button>
              </div>
            ) : (
              <div>
                <Camera className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-4">Photo * (Required)</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-cyan-500 text-blue-950 px-6 py-2 rounded-lg font-semibold hover:bg-cyan-400"
                >
                  Take/Upload Photo
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 text-blue-950 py-4 rounded-lg font-bold hover:bg-cyan-400 transition"
          >
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default HomePageFinal;
