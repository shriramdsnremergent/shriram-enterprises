import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Save } from 'lucide-react';

function FooterBoxManagement() {
  const [data, setData] = useState({ box1_image: '', box2_image: '', box3_image: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const fileRefs = {
    box1: useRef(null),
    box2: useRef(null),
    box3: useRef(null)
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/footer-box', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setData(response.data);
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

  const handleImageUpload = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setData(prev => ({ ...prev, [field]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteImage = (field) => {
    setData(prev => ({ ...prev, [field]: '' }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/footer-box', data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
      }
    } catch (error) {
      showMessage('error', 'Failed to save');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const FooterBoxItem = ({ title, field, refKey }) => (
    <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4">
      <h4 className="text-white font-semibold mb-3 text-center">{title}</h4>
      
      {data[field] ? (
        <div className="relative group">
          <img 
            src={data[field]} 
            alt={title}
            className="w-full h-40 object-contain bg-blue-800/30 rounded-lg"
          />
          <button
            onClick={() => handleDeleteImage(field)}
            className="absolute top-2 right-2 p-2 bg-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </button>
        </div>
      ) : (
        <div 
          onClick={() => fileRefs[refKey].current?.click()}
          className="w-full h-40 border-2 border-dashed border-cyan-400/50 rounded-lg flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
        >
          <div className="text-center">
            <Upload className="w-8 h-8 text-cyan-400/50 mx-auto mb-2" />
            <span className="text-gray-500 text-sm">Upload Image</span>
          </div>
        </div>
      )}
      <input
        type="file"
        ref={fileRefs[refKey]}
        accept="image/*"
        onChange={(e) => handleImageUpload(field, e.target.files[0])}
        className="hidden"
      />
    </div>
  );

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
        <h2 className="text-2xl font-bold text-white">Footer Box (Module 13)</h2>
        <p className="text-gray-400 mt-1">Upload images for the 3 footer boxes at the bottom of the page</p>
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

      <div className="grid md:grid-cols-3 gap-4">
        <FooterBoxItem title="Footer Box 1" field="box1_image" refKey="box1" />
        <FooterBoxItem title="Footer Box 2" field="box2_image" refKey="box2" />
        <FooterBoxItem title="Footer Box 3" field="box3_image" refKey="box3" />
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
      >
        <Save className="w-5 h-5" />
        <span>{loading ? 'Saving...' : 'Save Footer Boxes'}</span>
      </button>
    </div>
  );
}

export default FooterBoxManagement;
