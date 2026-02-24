import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Facebook, Instagram, MessageCircle, Phone, Mail, X, CheckCircle } from 'lucide-react';

// Carousel Box Component - rotates through images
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
            <div key={index} className={`w-1.5 h-1.5 rounded-full ${index === currentIndex ? 'bg-cyan-400' : 'bg-white/50'}`} />
          ))}
        </div>
      )}
    </div>
  );
}

// Testimonial Carousel Component
function TestimonialCarousel({ testimonials }) {
  const [startIndex, setStartIndex] = useState(0);
  
  useEffect(() => {
    if (testimonials && testimonials.length > 4) {
      const interval = setInterval(() => {
        setStartIndex(prev => (prev + 4) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [testimonials]);

  if (!testimonials || testimonials.length === 0) return null;

  const visibleTestimonials = [];
  for (let i = 0; i < 4; i++) {
    const index = (startIndex + i) % testimonials.length;
    if (testimonials[index]) visibleTestimonials.push(testimonials[index]);
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {visibleTestimonials.map((t, idx) => (
        <div key={idx} className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4 text-center">
          {t.image_base64 && (
            <img src={t.image_base64} alt={t.customer_name} className="w-16 h-16 rounded-full mx-auto mb-2 object-cover" />
          )}
          <div className="flex justify-center mb-2">
            {[1, 2, 3, 4, 5].map(star => (
              <span key={star} className={`text-sm ${star <= t.rating ? 'text-yellow-400' : 'text-gray-500'}`}>★</span>
            ))}
          </div>
          <p className="text-white font-semibold text-sm">{t.customer_name}</p>
          <p className="text-gray-400 text-xs mt-1 italic">"{t.review_text}"</p>
        </div>
      ))}
    </div>
  );
}

// Electrician Registration Modal
function ElectricianModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '', phone: '', whatsapp: '', alternate_phone: '',
    photo_base64: '', address: '', experience: '', instagram_id: '', facebook_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData(prev => ({ ...prev, photo_base64: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.photo_base64) { setError('Photo is required'); return; }
    if (!formData.name) { setError('Name is required'); return; }
    if (!formData.phone || formData.phone.length !== 10) { setError('Phone must be 10 digits'); return; }
    if (!formData.whatsapp || formData.whatsapp.length !== 10) { setError('WhatsApp must be 10 digits'); return; }

    setLoading(true);
    try {
      const response = await axiosInstance.post('/electrician-registration', formData);
      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => { onClose(); setSuccess(false); setFormData({
          name: '', phone: '', whatsapp: '', alternate_phone: '',
          photo_base64: '', address: '', experience: '', instagram_id: '', facebook_id: ''
        }); }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-blue-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-cyan-400/30">
          <h3 className="text-xl font-bold text-white">Electrician Registration</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-6 h-6" /></button>
        </div>
        
        {success ? (
          <div className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <p className="text-green-400 text-xl font-bold">Registration Successful!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg text-sm">{error}</div>}
            
            {/* Photo Upload - Top Right */}
            <div className="flex justify-end">
              <div className="w-24">
                <label className="block text-white text-xs mb-1">Photo *</label>
                {formData.photo_base64 ? (
                  <img src={formData.photo_base64} alt="Photo" className="w-24 h-24 rounded-lg object-cover" />
                ) : (
                  <label className="w-24 h-24 border-2 border-dashed border-cyan-400/50 rounded-lg flex items-center justify-center cursor-pointer hover:border-cyan-400">
                    <span className="text-cyan-400 text-xs">Upload</span>
                    <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files[0])} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-white text-sm mb-1">Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white text-sm mb-1">Phone Number *</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" placeholder="10 digits" />
              </div>
              <div>
                <label className="block text-white text-sm mb-1">WhatsApp Number *</label>
                <input type="tel" value={formData.whatsapp} onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" placeholder="10 digits" />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm mb-1">Alternate Number</label>
              <input type="tel" value={formData.alternate_phone} onChange={(e) => setFormData(prev => ({ ...prev, alternate_phone: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
            </div>

            <div>
              <label className="block text-white text-sm mb-1">Address</label>
              <textarea value={formData.address} onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" rows="2" />
            </div>

            <div>
              <label className="block text-white text-sm mb-1">Experience</label>
              <input type="text" value={formData.experience} onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white text-sm mb-1">Instagram ID</label>
                <input type="text" value={formData.instagram_id} onChange={(e) => setFormData(prev => ({ ...prev, instagram_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
              </div>
              <div>
                <label className="block text-white text-sm mb-1">Facebook ID</label>
                <input type="text" value={formData.facebook_id} onChange={(e) => setFormData(prev => ({ ...prev, facebook_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-blue-950 py-3 rounded-lg font-bold transition disabled:opacity-50">
              {loading ? 'Submitting...' : 'Send'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// Customer Enquiry Form Component
function CustomerEnquiryForm() {
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', enquiry_for: '', email: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (value.length <= 10) {
      setFormData(prev => ({ ...prev, phone: value }));
      if (value.length > 0 && value.length !== 10) {
        setPhoneError('Phone number must be exactly 10 digits');
      } else {
        setPhoneError('');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.phone.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return;
    }
    setLoading(true);
    try {
      const response = await axiosInstance.post('/customer-enquiry', formData);
      if (response.data.success) {
        setSuccess(true);
        setFormData({ name: '', phone: '', address: '', enquiry_for: '', email: '', description: '' });
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {success && (
        <div className="bg-green-500/20 border border-green-500 text-green-300 p-4 rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-5 h-5" />
          <span>Enquiry submitted successfully!</span>
        </div>
      )}
      <div>
        <label className="block text-white text-sm mb-1">Name</label>
        <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} required
          className="w-full px-4 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
      </div>
      <div>
        <label className="block text-white text-sm mb-1">Phone No (10 digits)</label>
        <input 
          type="tel" 
          value={formData.phone} 
          onChange={handlePhoneChange} 
          required
          maxLength="10"
          pattern="[0-9]{10}"
          placeholder="Enter 10 digit phone number"
          className={`w-full px-4 py-2 rounded-lg bg-blue-800/50 border text-white ${phoneError ? 'border-red-500' : 'border-cyan-400/30'}`} 
        />
        {phoneError && <p className="text-red-400 text-xs mt-1">{phoneError}</p>}
        {formData.phone.length > 0 && !phoneError && (
          <p className="text-cyan-400 text-xs mt-1">{formData.phone.length}/10 digits</p>
        )}
      </div>
      <div>
        <label className="block text-white text-sm mb-1">Address</label>
        <input type="text" value={formData.address} onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
          className="w-full px-4 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
      </div>
      <div>
        <label className="block text-white text-sm mb-1">Enquiry For</label>
        <input type="text" value={formData.enquiry_for} onChange={(e) => setFormData(prev => ({ ...prev, enquiry_for: e.target.value }))}
          className="w-full px-4 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
      </div>
      <div>
        <label className="block text-white text-sm mb-1">Email</label>
        <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          placeholder="Enter email address"
          className="w-full px-4 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" />
      </div>
      <div>
        <label className="block text-white text-sm mb-1">Description</label>
        <textarea value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full px-4 py-2 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white" rows="3" />
      </div>
      <button type="submit" disabled={loading || formData.phone.length !== 10}
        className="w-full bg-cyan-500 hover:bg-cyan-400 text-blue-950 py-3 rounded-lg font-bold transition disabled:opacity-50">
        {loading ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}

function HomePageFixed() {
  const [headerImage, setHeaderImage] = useState(null);
  const [socialLinks, setSocialLinks] = useState(null);
  const [gridImages, setGridImages] = useState([]);
  const [descBoxes, setDescBoxes] = useState(null);
  const [testimonials, setTestimonials] = useState([]);
  const [brandLogos, setBrandLogos] = useState([]);
  const [contactUs, setContactUs] = useState(null);
  const [footerBox, setFooterBox] = useState(null);
  const [spacing, setSpacing] = useState({
    spacing_5_6: 64, spacing_6_7: 32, spacing_7_8: 32, spacing_8_9: 32,
    spacing_9_10: 32, spacing_10_11: 32, spacing_11_12: 32, spacing_12_13: 32
  });
  const [loading, setLoading] = useState(true);
  const [showElectricianModal, setShowElectricianModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [headerRes, socialRes, gridsRes, descRes, testRes, brandsRes, contactRes, footerRes, spacingRes] = await Promise.all([
        axiosInstance.get('/header-bar'),
        axiosInstance.get('/social-media'),
        axiosInstance.get('/material-grids'),
        axiosInstance.get('/description-boxes'),
        axiosInstance.get('/testimonials'),
        axiosInstance.get('/brand-logos'),
        axiosInstance.get('/contact-us'),
        axiosInstance.get('/footer-box'),
        axiosInstance.get('/module-spacing')
      ]);
      setHeaderImage(headerRes.data.image_base64 || null);
      setSocialLinks(socialRes.data);
      setGridImages(gridsRes.data || []);
      setDescBoxes(descRes.data);
      setTestimonials(testRes.data || []);
      setBrandLogos(brandsRes.data || []);
      setContactUs(contactRes.data);
      setFooterBox(footerRes.data);
      setSpacing(spacingRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  const getBoxImages = (gridNumber, boxNumber) => {
    return gridImages.filter(img => img.grid_number === gridNumber && img.box_number === boxNumber).sort((a, b) => a.slot_number - b.slot_number);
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
            <div className="w-32"></div>
            <div className="flex-1 flex justify-center">
              {headerImage ? (
                <img src={headerImage} alt="Header" className="h-20 w-auto object-contain" />
              ) : (
                <span className="text-gray-500">Upload Header Image</span>
              )}
            </div>
            {/* MODULE 2: Social Media - Vertical */}
            <div className="w-32 flex flex-col items-end space-y-2">
              {socialLinks?.facebook_link && (
                <a href={socialLinks.facebook_link} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition">
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {socialLinks?.instagram_link && (
                <a href={socialLinks.instagram_link} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white">
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {socialLinks?.whatsapp_link && (
                <a href={socialLinks.whatsapp_link} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-400 transition">
                  <MessageCircle className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* MODULE 3, 4, 5: Material Grids + Description */}
        <div className="flex gap-6">
          {/* MODULE 3: Material Grid 1 */}
          <div className="w-32 flex-shrink-0 space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <CarouselBox key={boxNumber} images={getBoxImages(1, boxNumber)} />
            ))}
          </div>

          {/* MODULE 5: Description (Center) - Image */}
          <div className="flex-1 flex items-center justify-center">
            {descBoxes?.description_visible && descBoxes?.description_image && (
              <img src={descBoxes.description_image} alt="Description" className="max-w-full max-h-full object-contain" />
            )}
          </div>

          {/* MODULE 4: Material Grid 2 */}
          <div className="w-32 flex-shrink-0 space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <CarouselBox key={boxNumber} images={getBoxImages(2, boxNumber)} />
            ))}
          </div>
        </div>

        {/* MODULE 6: Description 1 - Text with formatting */}
        {descBoxes?.description1_visible && descBoxes?.description1_text && (
          <div style={{ marginTop: `${spacing.spacing_5_6}px` }}>
            <p style={{
              fontFamily: descBoxes.description1_font || 'Arial',
              fontSize: `${descBoxes.description1_size || 18}px`,
              textAlign: descBoxes.description1_align || 'center',
              color: '#e5e7eb',
              lineHeight: '1.6'
            }}>
              {descBoxes.description1_text}
            </p>
          </div>
        )}

        {/* MODULE 7: Testimonials */}
        {testimonials.length > 0 && (
          <div style={{ marginTop: `${spacing.spacing_6_7}px` }}>
            <TestimonialCarousel testimonials={testimonials} />
          </div>
        )}

        {/* MODULE 8: Description 2 - Text with formatting */}
        {descBoxes?.description2_visible && descBoxes?.description2_text && (
          <div style={{ marginTop: `${spacing.spacing_7_8}px` }}>
            <p style={{
              fontFamily: descBoxes.description2_font || 'Arial',
              fontSize: `${descBoxes.description2_size || 18}px`,
              textAlign: descBoxes.description2_align || 'center',
              color: '#e5e7eb',
              lineHeight: '1.6'
            }}>
              {descBoxes.description2_text}
            </p>
          </div>
        )}

        {/* MODULE 9: Brand Logos */}
        {brandLogos.length > 0 && (
          <div style={{ marginTop: `${spacing.spacing_8_9}px` }} className="grid grid-cols-6 md:grid-cols-10 gap-3">
            {brandLogos.map((logo) => (
              <div key={logo.id} className="bg-white rounded-lg p-2 aspect-square flex items-center justify-center">
                <img src={logo.image_base64} alt={logo.name} className="max-w-full max-h-full object-contain" />
              </div>
            ))}
          </div>
        )}

        {/* MODULE 10: Customer Enquiry Form - Left Aligned with Border */}
        <div style={{ marginTop: `${spacing.spacing_9_10}px` }} className="max-w-md border-2 border-cyan-400/50 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Customer Enquiry</h3>
          <CustomerEnquiryForm />
        </div>

        {/* MODULE 11: Electrician Corner */}
        <div style={{ marginTop: `${spacing.spacing_10_11}px` }} className="bg-blue-800/30 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Electrician Corner</h3>
          <button onClick={() => setShowElectricianModal(true)}
            className="bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-bold transition">
            Enquiry & Registration
          </button>
        </div>

        {/* MODULE 12: Contact Us */}
        {contactUs && (contactUs.phone || contactUs.whatsapp || contactUs.email || contactUs.google_maps_link) && (
          <div style={{ marginTop: `${spacing.spacing_11_12}px` }} className="bg-blue-800/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Contact Us</h3>
            <div className="flex flex-wrap gap-6">
              {contactUs.phone && (
                <div className="flex items-center space-x-2 text-gray-300">
                  <Phone className="w-5 h-5 text-cyan-400" />
                  <span>{contactUs.phone}</span>
                </div>
              )}
              {contactUs.whatsapp && (
                <div className="flex items-center space-x-2 text-gray-300">
                  <MessageCircle className="w-5 h-5 text-green-400" />
                  <span>{contactUs.whatsapp}</span>
                </div>
              )}
              {contactUs.email && (
                <div className="flex items-center space-x-2 text-gray-300">
                  <Mail className="w-5 h-5 text-red-400" />
                  <span>{contactUs.email}</span>
                </div>
              )}
              {contactUs.google_maps_link && (
                <a 
                  href={contactUs.google_maps_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  <span>View on Google Maps</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* MODULE 13: Footer Box */}
        {footerBox && (footerBox.box1_image || footerBox.box2_image || footerBox.box3_image) && (
          <div style={{ marginTop: `${spacing.spacing_12_13}px` }} className="grid grid-cols-3 gap-4">
            {footerBox.box1_image && <img src={footerBox.box1_image} alt="Footer 1" className="w-full h-40 object-contain" />}
            {footerBox.box2_image && <img src={footerBox.box2_image} alt="Footer 2" className="w-full h-40 object-contain" />}
            {footerBox.box3_image && <img src={footerBox.box3_image} alt="Footer 3" className="w-full h-40 object-contain" />}
          </div>
        )}
      </main>

      {/* Electrician Registration Modal */}
      <ElectricianModal isOpen={showElectricianModal} onClose={() => setShowElectricianModal(false)} />
    </div>
  );
}

export default HomePageFixed;
