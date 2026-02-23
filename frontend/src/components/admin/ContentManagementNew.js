import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Save, Upload, CheckCircle } from 'lucide-react';

function ContentManagementNew() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const logoInputRef = useRef(null);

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
      await axiosInstance.put('/admin/content', content, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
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
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 flex items-center space-x-2">
          <CheckCircle className="w-5 h-5" />
          <span>Content updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Logo Box */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Logo</h3>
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

        {/* Electrician Section Title */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Electrician Section</h3>
          <div>
            <label className="block text-white font-semibold mb-2">Section Title</label>
            <input
              type="text"
              name="electrician_box_title"
              value={content.electrician_box_title || 'For Electricians'}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              placeholder="For Electricians"
            />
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
