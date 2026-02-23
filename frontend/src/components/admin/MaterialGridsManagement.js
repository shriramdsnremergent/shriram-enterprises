import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle } from 'lucide-react';

function MaterialGridsManagement() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/material-grids', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setImages(response.data || []);
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setFetching(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const getImage = (gridNumber, boxNumber, slotNumber) => {
    return images.find(
      img => img.grid_number === gridNumber && img.box_number === boxNumber && img.slot_number === slotNumber
    );
  };

  const handleUpload = async (gridNumber, boxNumber, slotNumber, file) => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.post('/admin/material-grid', {
          grid_number: gridNumber,
          box_number: boxNumber,
          slot_number: slotNumber,
          image_base64: reader.result
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
        });
        
        if (response.data.success) {
          showMessage('success', response.data.message);
          fetchImages();
        }
      } catch (error) {
        showMessage('error', 'Failed to upload image');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (gridNumber, boxNumber, slotNumber) => {
    if (!window.confirm('Delete this image?')) return;
    
    setLoading(true);
    try {
      const response = await axiosInstance.delete(
        `/admin/material-grid/${gridNumber}/${boxNumber}/${slotNumber}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } }
      );
      
      if (response.data.success) {
        showMessage('success', response.data.message);
        fetchImages();
      }
    } catch (error) {
      showMessage('error', 'Failed to delete image');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Single box component with 3 image slots
  const GridBox = ({ gridNumber, boxNumber }) => {
    const fileRefs = [useRef(null), useRef(null), useRef(null)];
    
    return (
      <div className="bg-blue-900/50 border border-cyan-400/30 rounded-lg p-3">
        <h4 className="text-white text-sm font-semibold mb-2 text-center">Box {boxNumber + 1}</h4>
        <div className="flex gap-2">
          {[0, 1, 2].map(slotNumber => {
            const img = getImage(gridNumber, boxNumber, slotNumber);
            return (
              <div key={slotNumber} className="flex-1">
                {img ? (
                  <div className="relative group">
                    <img 
                      src={img.image_base64} 
                      alt={`Slot ${slotNumber + 1}`}
                      className="w-full h-16 object-cover rounded border border-cyan-400/50"
                    />
                    <button
                      onClick={() => handleDelete(gridNumber, boxNumber, slotNumber)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileRefs[slotNumber].current?.click()}
                    className="w-full h-16 border border-dashed border-cyan-400/50 rounded flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
                  >
                    <Upload className="w-4 h-4 text-cyan-400/50" />
                  </div>
                )}
                <input
                  type="file"
                  ref={fileRefs[slotNumber]}
                  accept="image/*"
                  onChange={(e) => handleUpload(gridNumber, boxNumber, slotNumber, e.target.files[0])}
                  className="hidden"
                />
              </div>
            );
          })}
        </div>
        <p className="text-gray-500 text-xs text-center mt-1">3 rotating images</p>
      </div>
    );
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
        <h2 className="text-2xl font-bold text-white">Material Grids (Module 3 & 4)</h2>
        <p className="text-gray-400 mt-1">Upload carousel images for both grids. Each box rotates 3 images.</p>
      </div>

      {/* Success/Error Message */}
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

      <div className="grid md:grid-cols-2 gap-6">
        {/* Material Grid 1 */}
        <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4">
          <h3 className="text-lg font-bold text-cyan-400 mb-4 text-center">Material Grid 1 (Left Side)</h3>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <GridBox key={boxNumber} gridNumber={1} boxNumber={boxNumber} />
            ))}
          </div>
        </div>

        {/* Material Grid 2 */}
        <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4">
          <h3 className="text-lg font-bold text-cyan-400 mb-4 text-center">Material Grid 2 (Right Side)</h3>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5].map(boxNumber => (
              <GridBox key={boxNumber} gridNumber={2} boxNumber={boxNumber} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MaterialGridsManagement;
