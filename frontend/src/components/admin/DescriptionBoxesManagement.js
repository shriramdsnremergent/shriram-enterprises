import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Eye, EyeOff, Save, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

const FONT_OPTIONS = [
  'Arial',
  'Times New Roman',
  'Georgia',
  'Verdana',
  'Courier New',
  'Impact',
  'Comic Sans MS'
];

function DescriptionBoxesManagement() {
  const [data, setData] = useState({
    description_image: '', description_visible: true,
    description1_text: '', description1_visible: true,
    description1_font: 'Arial', description1_size: 18, description1_align: 'center',
    description2_text: '', description2_visible: true,
    description2_font: 'Arial', description2_size: 18, description2_align: 'center'
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileRef = useRef(null);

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

  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setData(prev => ({ ...prev, description_image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleToggleVisibility = (field) => {
    setData(prev => ({ ...prev, [field]: !prev[field] }));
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

  // Formatting Controls Component
  const FormattingControls = ({ prefix }) => (
    <div className="flex flex-wrap gap-3 mb-3 p-3 bg-blue-800/30 rounded-lg">
      {/* Font Family */}
      <div>
        <label className="block text-gray-400 text-xs mb-1">Font</label>
        <select
          value={data[`${prefix}_font`] || 'Arial'}
          onChange={(e) => setData(prev => ({ ...prev, [`${prefix}_font`]: e.target.value }))}
          className="px-2 py-1 rounded bg-blue-900 border border-cyan-400/30 text-white text-sm"
        >
          {FONT_OPTIONS.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>
      
      {/* Font Size */}
      <div>
        <label className="block text-gray-400 text-xs mb-1">Size (px)</label>
        <input
          type="number"
          min="12"
          max="48"
          value={data[`${prefix}_size`] || 18}
          onChange={(e) => setData(prev => ({ ...prev, [`${prefix}_size`]: parseInt(e.target.value) || 18 }))}
          className="w-20 px-2 py-1 rounded bg-blue-900 border border-cyan-400/30 text-white text-sm"
        />
      </div>
      
      {/* Alignment */}
      <div>
        <label className="block text-gray-400 text-xs mb-1">Align</label>
        <div className="flex space-x-1">
          {[
            { value: 'left', icon: <AlignLeft className="w-4 h-4" /> },
            { value: 'center', icon: <AlignCenter className="w-4 h-4" /> },
            { value: 'right', icon: <AlignRight className="w-4 h-4" /> }
          ].map(({ value, icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setData(prev => ({ ...prev, [`${prefix}_align`]: value }))}
              className={`p-2 rounded ${
                data[`${prefix}_align`] === value
                  ? 'bg-cyan-500 text-blue-950'
                  : 'bg-blue-900 text-gray-400 hover:text-white'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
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
        <p className="text-gray-400 mt-1">Module 5: Image | Module 6 & 8: Text with formatting</p>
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

      <div className="space-y-4">
        {/* Module 5: Description - Image */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-white font-semibold">Module 5: Description</h4>
              <p className="text-gray-500 text-xs">Position: Center (between grids) - Image</p>
            </div>
            <button
              onClick={() => handleToggleVisibility('description_visible')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm ${
                data.description_visible 
                  ? 'bg-green-500/20 text-green-300 border border-green-500' 
                  : 'bg-red-500/20 text-red-300 border border-red-500'
              }`}
            >
              {data.description_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{data.description_visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>
          
          {data.description_image ? (
            <div className="relative group">
              <img 
                src={data.description_image} 
                alt="Description"
                className="w-full h-32 object-contain bg-blue-800/30 rounded-lg"
              />
              <button
                onClick={() => setData(prev => ({ ...prev, description_image: '' }))}
                className="absolute top-2 right-2 p-2 bg-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 className="w-4 h-4 text-white" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => fileRef.current?.click()}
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
            ref={fileRef}
            accept="image/*"
            onChange={(e) => handleImageUpload(e.target.files[0])}
            className="hidden"
          />
        </div>

        {/* Module 6: Description 1 - Text with formatting */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-white font-semibold">Module 6: Description 1</h4>
              <p className="text-gray-500 text-xs">Position: Below Material Grids - Text Box</p>
            </div>
            <button
              onClick={() => handleToggleVisibility('description1_visible')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm ${
                data.description1_visible 
                  ? 'bg-green-500/20 text-green-300 border border-green-500' 
                  : 'bg-red-500/20 text-red-300 border border-red-500'
              }`}
            >
              {data.description1_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{data.description1_visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>
          
          <FormattingControls prefix="description1" />
          
          <textarea
            value={data.description1_text || ''}
            onChange={(e) => setData(prev => ({ ...prev, description1_text: e.target.value }))}
            placeholder="Enter description 1 text..."
            className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
            rows="3"
            style={{
              fontFamily: data.description1_font || 'Arial',
              fontSize: `${data.description1_size || 18}px`,
              textAlign: data.description1_align || 'center'
            }}
          />
        </div>

        {/* Module 8: Description 2 - Text with formatting */}
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-white font-semibold">Module 8: Description 2</h4>
              <p className="text-gray-500 text-xs">Position: Below Testimonials - Text Box</p>
            </div>
            <button
              onClick={() => handleToggleVisibility('description2_visible')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm ${
                data.description2_visible 
                  ? 'bg-green-500/20 text-green-300 border border-green-500' 
                  : 'bg-red-500/20 text-red-300 border border-red-500'
              }`}
            >
              {data.description2_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{data.description2_visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>
          
          <FormattingControls prefix="description2" />
          
          <textarea
            value={data.description2_text || ''}
            onChange={(e) => setData(prev => ({ ...prev, description2_text: e.target.value }))}
            placeholder="Enter description 2 text..."
            className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
            rows="3"
            style={{
              fontFamily: data.description2_font || 'Arial',
              fontSize: `${data.description2_size || 18}px`,
              textAlign: data.description2_align || 'center'
            }}
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
      >
        <Save className="w-5 h-5" />
        <span>{loading ? 'Saving...' : 'Save All Changes'}</span>
      </button>
    </div>
  );
}

export default DescriptionBoxesManagement;
