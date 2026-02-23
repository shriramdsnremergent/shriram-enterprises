import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, Image, CheckCircle, AlertCircle } from 'lucide-react';

function DescriptionBoxManagement() {
  const [imageData, setImageData] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDescriptionBox();
  }, []);

  const fetchDescriptionBox = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/description-box', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.image_base64) {
        setImageData(response.data.image_base64);
        setPreview(response.data.image_base64);
      }
    } catch (error) {
      console.error('Error fetching description box:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showMessage('error', 'Image size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        setImageData(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleSave = async () => {
    if (!imageData) {
      showMessage('error', 'Please select an image first');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/description-box', 
        { image_base64: imageData },
        { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } }
      );
      
      if (response.data.success) {
        showMessage('success', response.data.message || 'Description Box image saved successfully!');
      }
    } catch (error) {
      showMessage('error', 'Failed to save image. Please try again.');
      console.error('Error saving description box:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete the Description Box image?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.delete('/admin/description-box', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      
      if (response.data.success) {
        setImageData(null);
        setPreview(null);
        showMessage('success', response.data.message || 'Description Box image deleted successfully!');
      }
    } catch (error) {
      showMessage('error', 'Failed to delete image. Please try again.');
      console.error('Error deleting description box:', error);
    } finally {
      setLoading(false);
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Description Box</h2>
          <p className="text-gray-400 mt-1">Upload an image to display in the center section of the homepage</p>
        </div>
      </div>

      {/* Success/Error Message */}
      {message.text && (
        <div className={`flex items-center space-x-3 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-500/20 border border-green-500 text-green-300' 
            : 'bg-red-500/20 border border-red-500 text-red-300'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-6">
        {/* Image Preview Area */}
        <div className="mb-6">
          <label className="block text-white font-semibold mb-3">Current Image</label>
          
          {preview ? (
            <div className="relative">
              <div className="bg-blue-900/50 rounded-lg p-4 border-2 border-dashed border-cyan-400/50">
                <img 
                  src={preview} 
                  alt="Description Box Preview" 
                  className="w-full max-h-96 object-contain rounded-lg mx-auto"
                />
              </div>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="absolute top-6 right-6 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-900/50 rounded-lg p-12 border-2 border-dashed border-cyan-400/50 text-center cursor-pointer hover:border-cyan-400 transition"
            >
              <Image className="w-16 h-16 text-cyan-400/50 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">No image uploaded yet</p>
              <p className="text-cyan-400 text-sm">Click to upload an image</p>
            </div>
          )}
        </div>

        {/* Upload Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center space-x-2 bg-blue-700 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition"
          >
            <Upload className="w-5 h-5" />
            <span>{preview ? 'Change Image' : 'Upload Image'}</span>
          </button>

          {preview && (
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
            >
              {loading ? (
                <span>Saving...</span>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Save Image</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-blue-900/30 rounded-lg">
          <h4 className="text-cyan-400 font-semibold mb-2">Tips:</h4>
          <ul className="text-gray-400 text-sm space-y-1">
            <li>• Recommended size: 800x400 pixels or similar aspect ratio</li>
            <li>• Maximum file size: 5MB</li>
            <li>• Supported formats: JPG, PNG, WebP</li>
            <li>• This image will appear in the center of the homepage between the product grids</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default DescriptionBoxManagement;
