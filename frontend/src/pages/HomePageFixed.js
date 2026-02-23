import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Youtube, Instagram, Facebook, X, Camera } from 'lucide-react';

function HomePageFixed() {
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [grid1, setGrid1] = useState({});
  const [grid2, setGrid2] = useState({});
  const [testimonials, setTestimonials] = useState([]);
  const [brands, setBrands] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [descriptionBoxImage, setDescriptionBoxImage] = useState(null);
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
      const [contentRes, settingsRes, grid1Res, grid2Res, testimonialsRes, brandsRes, socialRes, descBoxRes] = await Promise.all([
        axiosInstance.get('/content'),
        axiosInstance.get('/settings'),
        axiosInstance.get('/material-grid/1'),
        axiosInstance.get('/material-grid/2'),
        axiosInstance.get('/testimonials'),
        axiosInstance.get('/brands'),
        axiosInstance.get('/social-media'),
        axiosInstance.get('/description-box')
      ]);
      
      setContent(contentRes.data);
      setSettings(settingsRes.data);
      setSocialLinks(socialRes.data);
      setDescriptionBoxImage(descBoxRes.data.image_base64 || null);
      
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
      {/* Logo Box with Social Media - Sticky Header */}
      <header className="sticky top-0 z-50 bg-blue-900/95 backdrop-blur-sm border-b border-cyan-400/20 py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo - Center */}
            <div className="flex-1"></div>
            <div className="flex-1 flex justify-center">
              {content?.logo_base64 ? (
                <img src={content.logo_base64} alt="ShriRam Enterprises" className="h-24 w-auto" />
              ) : (
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-white">ShriRam Enterprises</h1>
                  <p className="text-xl text-cyan-400">The Electrical Super Market</p>
                </div>
              )}
            </div>
            
            {/* Social Media - Right */}
            <div className="flex-1 flex justify-end items-center space-x-3">
              {socialLinks.map(link => {
                const Icon = link.platform === 'youtube' ? Youtube :
                           link.platform === 'instagram' ? Instagram :
                           link.platform === 'facebook' ? Facebook : null;
                
                return Icon ? (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" 
                     className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition">
                    <Icon className="w-5 h-5" />
                  </a>
                ) : null;
              })}
              <button
                onClick={() => setShowElectricianModal(true)}
                className="w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center text-blue-950 hover:bg-cyan-400 transition font-bold text-xs"
              >
                REG
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Material Grids with Description Box in Center */}
        <div className="grid lg:grid-cols-12 gap-6 mb-12">
          {/* Material Grid 1 - Left */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {[0, 1, 2, 3, 4, 5].map(boxNum => (
                <MaterialGridBox key={boxNum} boxImages={grid1[boxNum]} />
              ))}
            </div>
          </div>
          
          {/* Description Box - Center (Image Module) */}
          <div className="lg:col-span-8 flex items-center justify-center">
            {descriptionBoxImage ? (
              <div className="bg-blue-800/40 backdrop-blur-sm border-2 border-cyan-400/40 rounded-2xl p-4 h-full flex items-center justify-center w-full">
                <img 
                  src={descriptionBoxImage} 
                  alt="Description" 
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              </div>
            ) : (
              <div className="bg-blue-800/20 border-2 border-dashed border-cyan-400/30 rounded-2xl p-8 h-full flex items-center justify-center w-full min-h-[300px]">
                <p className="text-gray-500 text-center">Description Box - Upload image from Admin Panel</p>
              </div>
            )}
          </div>
          
          {/* Material Grid 2 - Right */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
              {[0, 1, 2, 3, 4, 5].map(boxNum => (
                <MaterialGridBox key={boxNum} boxImages={grid2[boxNum]} />
              ))}
            </div>
          </div>
        </div>

        {/* Text Box 1 */}
        {content?.text_box_1 && content.text_box_1.trim() !== '' && (
          <div className="mb-8">
            <p className="text-gray-300 text-left text-lg">{content.text_box_1}</p>
          </div>
        )}

        {/* Testimonials (No Heading) */}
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
        {content?.text_box_2 && content.text_box_2.trim() !== '' && (
          <div className="mb-8 text-center">
            <p className="text-gray-300 text-lg">{content.text_box_2}</p>
          </div>
        )}

        {/* Brand Logos */}
        {brands.length > 0 && (
          <section className="mb-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">EXTRAORDINARY RANGE</h2>
              <p className="text-2xl font-bold text-cyan-400 mb-2">EXTRA ORDINARY PRICES</p>
              <p className="text-lg text-gray-300">Shop from India's most trusted electrical brands at unbeatable prices</p>
            </div>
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

        {/* Electrician Section - Near Footer */}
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
        <ElectricianModal onClose={() => setShowElectricianModal(false)} settings={settings} />
      )}

      {/* Footer */}
      <footer className="bg-blue-900 border-t border-cyan-400/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-300 mb-2">
              <strong>Phone:</strong> {settings?.whatsapp_number}
            </p>
            <p className="text-gray-300 mb-2">
              <strong>Email:</strong> {settings?.notification_email}
            </p>
            {settings?.google_maps_link && (
              <p className="text-gray-300 mb-4">
                <a href={settings.google_maps_link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300">
                  📍 View on Google Maps
                </a>
              </p>
            )}
            <p className="text-gray-400 text-sm mt-4">© 2025 ShriRam Enterprises. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Customer Enquiry Form - Updated Fields
function CustomerEnquiryForm({ settings }) {
  const [formData, setFormData] = useState({ 
    name: '', 
    phone_number: '', 
    address: '', 
    enquiry_for: '', 
    description: '' 
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosInstance.post('/enquiries', {
        name: formData.name,
        location: formData.address,
        description: `Enquiry For: ${formData.enquiry_for}\n\n${formData.description}`
      });
      setSuccess(true);
      if (response.data.whatsapp_link) {
        window.open(response.data.whatsapp_link, '_blank');
      }
      setFormData({ name: '', phone_number: '', address: '', enquiry_for: '', description: '' });
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      alert('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && (
        <div className="p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 text-center">
          ✅ Thank you! Your enquiry has been submitted successfully. We will contact you soon.
        </div>
      )}
      
      <div>
        <label className="block text-white font-semibold mb-2">Customer Name *</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          placeholder="Enter your name"
        />
      </div>

      <div>
        <label className="block text-white font-semibold mb-2">Phone Number *</label>
        <input
          type="tel"
          value={formData.phone_number}
          onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
          required
          className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          placeholder="Enter phone number"
        />
      </div>

      <div>
        <label className="block text-white font-semibold mb-2">Address *</label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          required
          className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          placeholder="Enter your address"
        />
      </div>

      <div>
        <label className="block text-white font-semibold mb-2">Enquiry For *</label>
        <input
          type="text"
          value={formData.enquiry_for}
          onChange={(e) => setFormData({ ...formData, enquiry_for: e.target.value })}
          required
          className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          placeholder="e.g., Switches, Wires, Lighting"
        />
      </div>

      <div>
        <label className="block text-white font-semibold mb-2">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows="4"
          className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
          placeholder="Additional details..."
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-cyan-500 text-blue-950 py-4 rounded-lg font-bold hover:bg-cyan-400 transition"
      >
        {loading ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}

// Electrician Modal - Same as before
function ElectricianModal({ onClose, settings }) {
  const [formData, setFormData] = useState({
    name: '', phone_number: '', photo_base64: '', age: '', experience: '',
    whatsapp_number: '', alternate_phone: '', residence_address: '', email: '', 
    instagram_id: '', facebook_id: ''
  });
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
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
      alert('Name, Phone Number, and Photo are mandatory!');
      return;
    }

    if (formData.phone_number.replace(/\D/g, '').length !== 10) {
      alert('Phone number must be 10 digits!');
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
      
      setSuccess(true);
      if (response.data.whatsapp_link) {
        window.open(response.data.whatsapp_link, '_blank');
      }
      setTimeout(() => onClose(), 3000);
    } catch (error) {
      alert('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-blue-900 border-2 border-cyan-400/50 rounded-2xl max-w-3xl w-full my-8 p-8 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-white hover:text-cyan-400">
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-white mb-6 text-center">Electrician Registration</h2>

        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 text-center">
            ✅ Data Submitted Successfully! Your registration is under review. We will contact you soon.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white font-semibold mb-2">Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-white font-semibold mb-2">Phone Number (10 digits) <span className="text-red-500">*</span></label>
            <input
              type="tel"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              required
              className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
            />
          </div>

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
                <p className="text-gray-300 mb-4">Photo <span className="text-red-500">*</span> (Required)</p>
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

export default HomePageFixed;
