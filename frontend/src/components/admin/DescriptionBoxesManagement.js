import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

function DescriptionBoxesManagement() {
  const [data, setData] = useState({
    description_image: '', description_visible: true,
    description1_image: '', description1_visible: true,
    description2_image: '', description2_visible: true
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const fileRefs = {
    description: useRef(null),
    description1: useRef(null),
    description2: useRef(null)
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/description-boxes', {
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

  const handleToggleVisibility = (field) => {
    setData(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleDeleteImage = (field) => {
    setData(prev => ({ ...prev, [field]: '' }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/description-boxes', data, {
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

  const DescriptionBox = ({ title, imageField, visibleField, position }) => (
    <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-white font-semibold">{title}</h4>
        <button
          onClick={() => handleToggleVisibility(visibleField)}
          className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm ${
            data[visibleField] 
              ? 'bg-green-500/20 text-green-300 border border-green-500' 
              : 'bg-red-500/20 text-red-300 border border-red-500'
          }`}
        >
          {data[visibleField] ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span>{data[visibleField] ? 'Visible' : 'Hidden'}</span>
        </button>
      </div>
      <p className="text-gray-500 text-xs mb-3">Position: {position}</p>
      
      {data[imageField] ? (
        <div className="relative group">
          <img 
            src={data[imageField]} 
            alt={title}
            className="w-full h-32 object-contain bg-blue-800/30 rounded-lg"
          />
          <button
            onClick={() => handleDeleteImage(imageField)}
            className="absolute top-2 right-2 p-2 bg-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </button>
        </div>
      ) : (
        <div 
          onClick={() => fileRefs[imageField.replace('_image', '')].current?.click()}
          className="w-full h-32 border-2 border-dashed border-cyan-400/50 rounded-lg flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
        >
          <div className="text-center">
            <Upload className="w-8 h-8 text-cyan-400/50 mx-auto mb-2" />
            <span className="text-gray-500 text-sm">Upload Image</span>
          </div>
        </div>
      )}
      <input
        type="file"
        ref={fileRefs[imageField.replace('_image', '')]}
        accept="image/*"
        onChange={(e) => handleImageUpload(imageField, e.target.files[0])}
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
        <h2 className="text-2xl font-bold text-white">Description Boxes (Module 5, 6, 8)</h2>
        <p className="text-gray-400 mt-1">Upload images and toggle visibility for each description box</p>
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
        <DescriptionBox 
          title="Module 5: Description" 
          imageField="description_image" 
          visibleField="description_visible"
          position="Center (between grids)"
        />
        <DescriptionBox 
          title="Module 6: Description 1" 
          imageField="description1_image" 
          visibleField="description1_visible"
          position="Below Material Grids"
        />
        <DescriptionBox 
          title="Module 8: Description 2" 
          imageField="description2_image" 
          visibleField="description2_visible"
          position="Below Testimonials"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Save All Changes'}
      </button>
    </div>
  );
}

export default DescriptionBoxesManagement;
