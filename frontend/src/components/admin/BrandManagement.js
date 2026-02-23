import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Plus, Trash2 } from 'lucide-react';

function BrandManagement() {
  const [brands, setBrands] = useState([]);
  const [maxRows, setMaxRows] = useState(3);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axiosInstance.get('/brands');
      setBrands(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const name = prompt('Enter brand name:');
    if (!name) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const row = Math.floor(brands.length / 6);
        const col = brands.length % 6;
        
        await axiosInstance.post('/admin/brands', {
          name,
          logo_base64: reader.result,
          row,
          col
        });
        fetchBrands();
      } catch (error) {
        console.error('Error:', error);
        alert('Failed to upload brand logo');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this brand logo?')) {
      try {
        await axiosInstance.delete(`/admin/brands/${id}`);
        fetchBrands();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const uploadInputRef = useRef(null);

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Brand Logo Management</h2>
      <p className="text-gray-300 mb-6">
        Upload brand/dealership logos. Grid shows 6 columns. You can add up to 10 rows (60 logos total).
      </p>

      {/* Upload Button */}
      <div className="mb-8">
        <input
          type="file"
          ref={uploadInputRef}
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => uploadInputRef.current?.click()}
          className="bg-cyan-500 text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Brand Logo</span>
        </button>
        <p className="text-gray-400 text-sm mt-2">Current: {brands.length} logos | Max: 60 logos (6 cols × 10 rows)</p>
      </div>

      {/* Brand Grid Display */}
      {brands.length > 0 ? (
        <div className="bg-blue-900/50 border-2 border-cyan-400/50 rounded-2xl p-8">
          <div className="grid grid-cols-6 gap-4">
            {brands.map((brand) => (
              <div key={brand.id} className="relative bg-white rounded-lg p-3 hover:shadow-lg hover:shadow-cyan-400/50 transition group">
                <img 
                  src={brand.logo_base64} 
                  alt={brand.name} 
                  className="w-full h-16 object-contain"
                />
                <p className="text-center text-xs text-gray-700 mt-1 truncate">{brand.name}</p>
                <button
                  onClick={() => handleDelete(brand.id)}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-blue-900/50 border-2 border-dashed border-cyan-400/50 rounded-2xl p-12 text-center">
          <p className="text-gray-400">No brand logos yet. Click "Add Brand Logo" to start.</p>
        </div>
      )}
    </div>
  );
}

export default BrandManagement;
