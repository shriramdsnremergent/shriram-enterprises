import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Save, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';

function SpacingManagement() {
  const [spacing, setSpacing] = useState({
    spacing_5_6: 64,
    spacing_6_7: 32,
    spacing_7_8: 32,
    spacing_8_9: 32,
    spacing_9_10: 32,
    spacing_10_11: 32,
    spacing_11_12: 32,
    spacing_12_13: 32
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSpacing();
  }, []);

  const fetchSpacing = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/module-spacing', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setSpacing(response.data);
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

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/module-spacing', spacing, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
      }
    } catch (error) {
      showMessage('error', error.response?.data?.detail || 'Failed to save');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSpacing({
      spacing_5_6: 64,
      spacing_6_7: 32,
      spacing_7_8: 32,
      spacing_8_9: 32,
      spacing_9_10: 32,
      spacing_10_11: 32,
      spacing_11_12: 32,
      spacing_12_13: 32
    });
  };

  const spacingFields = [
    { key: 'spacing_5_6', label: 'Between Module 5 (Description Image) & Module 6 (Description Text 1)' },
    { key: 'spacing_6_7', label: 'Between Module 6 (Description Text 1) & Module 7 (Testimonials)' },
    { key: 'spacing_7_8', label: 'Between Module 7 (Testimonials) & Module 8 (Description Text 2)' },
    { key: 'spacing_8_9', label: 'Between Module 8 (Description Text 2) & Module 9 (Brand Logos)' },
    { key: 'spacing_9_10', label: 'Between Module 9 (Brand Logos) & Module 10 (Customer Enquiry)' },
    { key: 'spacing_10_11', label: 'Between Module 10 (Customer Enquiry) & Module 11 (Electrician Corner)' },
    { key: 'spacing_11_12', label: 'Between Module 11 (Electrician Corner) & Module 12 (Contact Us)' },
    { key: 'spacing_12_13', label: 'Between Module 12 (Contact Us) & Module 13 (Footer)' },
  ];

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
        <h2 className="text-2xl font-bold text-white">Module Spacing</h2>
        <p className="text-gray-400 mt-1">Adjust the vertical spacing (in pixels) between modules 5-13</p>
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

      <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-6 space-y-6">
        {spacingFields.map(field => (
          <div key={field.key} className="flex flex-col md:flex-row md:items-center gap-4">
            <label className="text-gray-300 text-sm flex-1">{field.label}</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="200"
                step="8"
                value={spacing[field.key]}
                onChange={(e) => setSpacing(prev => ({ ...prev, [field.key]: parseInt(e.target.value) }))}
                className="w-40 accent-cyan-400"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={spacing[field.key]}
                  onChange={(e) => setSpacing(prev => ({ ...prev, [field.key]: parseInt(e.target.value) || 0 }))}
                  className="w-20 px-3 py-2 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white text-center"
                />
                <span className="text-gray-400 text-sm">px</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview hint */}
      <div className="bg-blue-900/30 border border-cyan-400/20 rounded-lg p-4">
        <p className="text-gray-400 text-sm">
          <strong className="text-cyan-400">Tip:</strong> Common values: 16px (small), 32px (medium), 64px (large), 96px (extra large)
        </p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </button>
        
        <button
          onClick={handleReset}
          className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Reset to Default</span>
        </button>
      </div>
    </div>
  );
}

export default SpacingManagement;
