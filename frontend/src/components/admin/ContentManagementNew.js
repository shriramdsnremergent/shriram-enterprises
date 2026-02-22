import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Save, Upload } from 'lucide-react';

function ContentManagementNew() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const logoInputRef = useRef(null);
  const bottomBoxInputRef = useRef(null);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axiosInstance.get('/content');
      setContent(response.data);
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const handleChange = (e) => {
    setContent({ ...content, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setContent({ ...content, [field]: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axiosInstance.put('/admin/content', content);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to update content');
    } finally {
      setLoading(false);
    }
  };

  if (!content) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Content Management</h2>

      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300">
          ✅ Content updated successfully!
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Module 1 - Logo Box */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Module 1 - Logo Box</h3>
          <div>
            <label className="block text-white font-semibold mb-2">Logo Image</label>
            {content.logo_base64 && (
              <img src={content.logo_base64} alt="Logo" className="h-24 mb-4 bg-white p-2 rounded" />
            )}
            <input
              type="file"
              ref={logoInputRef}
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'logo_base64')}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current.click()}
              className="bg-cyan-500 text-blue-950 px-6 py-2 rounded-lg font-semibold hover:bg-cyan-400 flex items-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Logo</span>
            </button>
          </div>
        </div>

        {/* Module 2 - Center Module */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Module 2 - Center Module Text</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Center Text</label>
              <textarea
                name="center_module_text"
                value={content.center_module_text}
                onChange={handleChange}
                rows="8"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              ></textarea>
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Text Size (%)</label>
              <select
                name="center_module_size"
                value={content.center_module_size}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              >
                <option value="75">75% (Small)</option>
                <option value="100">100% (Normal)</option>
                <option value="125">125% (Large)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Small Text Box */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Small Text Box (Below Module 2)</h3>
          <div>
            <label className="block text-white font-semibold mb-2">Text (Max 100 characters)</label>
            <input
              type="text"
              name="small_text_box"
              value={content.small_text_box}
              onChange={handleChange}
              maxLength="100"
              className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              placeholder="Enter text (max 100 characters)"
            />
            <p className="text-gray-400 text-sm mt-2">{content.small_text_box?.length || 0}/100 characters</p>
          </div>
        </div>

        {/* Bottom Box */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Bottom Box Image</h3>
          <div>
            {content.bottom_box_image && (
              <img src={content.bottom_box_image} alt="Bottom Box" className="w-full max-h-48 object-cover mb-4 rounded" />
            )}
            <input
              type="file"
              ref={bottomBoxInputRef}
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'bottom_box_image')}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => bottomBoxInputRef.current.click()}
              className="bg-cyan-500 text-blue-950 px-6 py-2 rounded-lg font-semibold hover:bg-cyan-400 flex items-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Bottom Box Image</span>
            </button>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Contact Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white font-semibold mb-2">Phone</label>
              <input
                type="text"
                name="contact_phone"
                value={content.contact_phone}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Email</label>
              <input
                type="email"
                name="contact_email"
                value={content.contact_email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-white font-semibold mb-2">Address</label>
            <textarea
              name="contact_address"
              value={content.contact_address}
              onChange={handleChange}
              rows="3"
              className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
            ></textarea>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Social Media Links</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">YouTube URL</label>
              <input
                type="url"
                name="youtube_link"
                value={content.youtube_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://youtube.com/..."
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Instagram URL</label>
              <input
                type="url"
                name="instagram_link"
                value={content.instagram_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://instagram.com/..."
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Facebook URL</label>
              <input
                type="url"
                name="facebook_link"
                value={content.facebook_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://facebook.com/..."
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-cyan-400 transition transform hover:scale-105 disabled:opacity-50 flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </form>
    </div>
  );
}

export default ContentManagementNew;
