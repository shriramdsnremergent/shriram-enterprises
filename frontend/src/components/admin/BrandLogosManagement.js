import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Plus } from 'lucide-react';

function BrandLogosManagement() {
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileRef = useRef(null);

  useEffect(() => {
    fetchLogos();
  }, []);

  const fetchLogos = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/brand-logos', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setLogos(response.data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setFetching(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleUpload = async (file) => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.post('/admin/brand-logo', {
          image_base64: reader.result,
          name: file.name.split('.')[0]
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
        });
        if (response.data.success) {
          showMessage('success', response.data.message);
          fetchLogos();
        }
      } catch (error) {
        showMessage('error', error.response?.data?.detail || 'Failed to add');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this logo?')) return;
    
    try {
      const response = await axiosInstance.delete(`/admin/brand-logo/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
        fetchLogos();
      }
    } catch (error) {
      showMessage('error', 'Failed to delete');
      console.error('Error:', error);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Brand Logos (Module 9)</h2>
        <p className="text-gray-400 mt-1">Add up to 60 brand logos</p>
        <p className="text-cyan-400 text-sm mt-1">{logos.length}/60 logos added</p>
      </div>

      {message.text && (
        <div className={`flex items-center space-x-3 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-500/20 border border-green-500 text-green-300' 
            : 'bg-red-500/20 border border-red-500 text-red-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      {/* Upload Button */}
      {logos.length < 60 && (
        <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4">
          <input
            type="file"
            ref={fileRef}
            accept="image/*"
            onChange={(e) => handleUpload(e.target.files[0])}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
            <span>{loading ? 'Uploading...' : 'Add Brand Logo'}</span>
          </button>
        </div>
      )}

      {/* Existing Logos Grid */}
      <div className="grid grid-cols-6 md:grid-cols-10 gap-3">
        {logos.map((logo) => (
          <div key={logo.id} className="relative group">
            <div className="bg-white rounded-lg p-2 aspect-square flex items-center justify-center">
              <img 
                src={logo.image_base64} 
                alt={logo.name} 
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <button
              onClick={() => handleDelete(logo.id)}
              className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition"
            >
              <Trash2 className="w-3 h-3 text-white" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BrandLogosManagement;
