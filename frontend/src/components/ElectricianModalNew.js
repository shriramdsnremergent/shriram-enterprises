import React, { useState, useRef } from 'react';
import axiosInstance from '../api/axios';
import { X, Camera, Upload, User, Phone, Mail, MapPin, Instagram } from 'lucide-react';

function ElectricianModalNew({ onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    whatsapp_number: '',
    alternate_phone: '',
    age: '',
    address: '',
    email: '',
    instagram_id: '',
    experience_years: ''
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result);
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone_number || !formData.whatsapp_number || !formData.alternate_phone || !photo) {
      setError('Please fill all mandatory fields (*) and upload a photo');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });
      submitData.append('photo_base64', photo);

      const response = await axiosInstance.post('/electricians/register', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (err) {
      setError('Failed to submit registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-blue-900 border-2 border-cyan-400/50 rounded-2xl max-w-4xl w-full my-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="sticky top-4 right-4 float-right text-white hover:text-cyan-400 transition z-10 bg-blue-800 rounded-full p-2"
          data-testid="close-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8 clear-both">
          <h2 className="text-3xl font-bold text-white mb-2 text-center">Electrician Registration</h2>
          <p className="text-gray-300 text-center mb-6">Join our network of skilled electricians</p>

          {success && (
            <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 text-center" data-testid="registration-success-message">
              ✅ Data Submitted Successfully!<br />
              Your registration is under review. We will contact you soon.
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300 text-center" data-testid="registration-error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-white font-semibold mb-2">
                    <User className="inline w-4 h-4 mr-2" />
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                    placeholder="Full name"
                    data-testid="electrician-name-input"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      <Phone className="inline w-4 h-4 mr-2" />
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone_number"
                      value={formData.phone_number}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                      placeholder="Phone number"
                      data-testid="electrician-phone-input"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-semibold mb-2">
                      WhatsApp Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="whatsapp_number"
                      value={formData.whatsapp_number}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                      placeholder="WhatsApp number"
                      data-testid="electrician-whatsapp-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    Alternate Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="alternate_phone"
                    value={formData.alternate_phone}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                    placeholder="Alternate phone number"
                    data-testid="electrician-alternate-phone-input"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-semibold mb-2">Age</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                      placeholder="Age"
                      data-testid="electrician-age-input"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-semibold mb-2">Years of Experience</label>
                    <input
                      type="number"
                      name="experience_years"
                      value={formData.experience_years}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                      placeholder="Experience"
                      data-testid="electrician-experience-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    <MapPin className="inline w-4 h-4 mr-2" />
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                    placeholder="Complete address"
                    data-testid="electrician-address-input"
                  />
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    <Mail className="inline w-4 h-4 mr-2" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                    placeholder="email@example.com"
                    data-testid="electrician-email-input"
                  />
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    <Instagram className="inline w-4 h-4 mr-2" />
                    Instagram ID
                  </label>
                  <input
                    type="text"
                    name="instagram_id"
                    value={formData.instagram_id}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                    placeholder="@username"
                    data-testid="electrician-instagram-input"
                  />
                </div>
              </div>

              <div className="md:col-span-1">
                <label className="block text-white font-semibold mb-2 text-center">
                  <Camera className="inline w-4 h-4 mr-2" />
                  Photo <span className="text-red-500">*</span>
                </label>
                <div className="bg-blue-800/50 border-2 border-dashed border-cyan-400/50 rounded-xl p-4 text-center h-80 flex flex-col items-center justify-center">
                  {photoPreview ? (
                    <div className="relative w-full h-full">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {
                          setPhoto(null);
                          setPhotoPreview(null);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                        data-testid="remove-photo-btn"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 w-full">
                      <Camera className="w-16 h-16 text-cyan-400 mx-auto" />
                      <p className="text-gray-300 text-sm">Upload your photo</p>
                      <div className="space-y-2">
                        <input
                          type="file"
                          ref={cameraInputRef}
                          accept="image/*"
                          capture="environment"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current.click()}
                          className="w-full bg-cyan-500 text-blue-950 px-4 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition text-sm"
                          data-testid="take-photo-btn"
                        >
                          📷 Take Photo
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current.click()}
                          className="w-full border-2 border-cyan-400 text-cyan-400 px-4 py-3 rounded-lg font-semibold hover:bg-cyan-400 hover:text-blue-950 transition text-sm"
                          data-testid="upload-photo-btn"
                        >
                          📁 Upload Photo
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-500 text-blue-950 py-4 rounded-lg font-bold text-lg hover:bg-cyan-400 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="electrician-submit-btn"
              >
                {loading ? 'Submitting...' : 'Submit Registration'}
              </button>
              <p className="text-gray-400 text-sm text-center mt-2">
                <span className="text-red-500">*</span> Required fields
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ElectricianModalNew;
