import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2 } from 'lucide-react';

function MaterialGridManagement() {
  const [grid1, setGrid1] = useState({});
  const [grid2, setGrid2] = useState({});

  useEffect(() => {
    fetchGrids();
  }, []);

  const fetchGrids = async () => {
    try {
      const [grid1Res, grid2Res] = await Promise.all([
        axiosInstance.get('/material-grid/1'),
        axiosInstance.get('/material-grid/2')
      ]);
      
      // Organize by box number and slot
      const g1 = {};
      const g2 = {};
      
      grid1Res.data.forEach(item => {
        if (!g1[item.box_number]) g1[item.box_number] = {};
        g1[item.box_number][item.image_slot] = item;
      });
      
      grid2Res.data.forEach(item => {
        if (!g2[item.box_number]) g2[item.box_number] = {};
        g2[item.box_number][item.image_slot] = item;
      });
      
      setGrid1(g1);
      setGrid2(g2);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleImageUpload = async (gridNumber, boxNumber, imageSlot, file) => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await axiosInstance.post('/admin/material-grid', {
          grid_number: gridNumber,
          box_number: boxNumber,
          image_slot: imageSlot,
          image_base64: reader.result,
          border_color: '#22d3ee',
          border_style: 'solid',
          border_width: 2
        });
        fetchGrids();
      } catch (error) {
        console.error('Error:', error);
        alert('Failed to upload image');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Delete this image?')) {
      try {
        await axiosInstance.delete(`/admin/material-grid/${itemId}`);
        fetchGrids();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const GridBox = ({ gridNumber, boxNumber, grid }) => {
    const box = grid[boxNumber] || {};
    const inputRefs = [useRef(null), useRef(null), useRef(null)];

    return (
      <div className="bg-blue-900/50 border-2 border-cyan-400/50 rounded-xl p-4">
        <h4 className="text-white font-bold mb-3 text-center">Box {boxNumber + 1}</h4>
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map(slot => (
            <div key={slot} className="relative">
              {box[slot] ? (
                <div className="relative group">
                  <img 
                    src={box[slot].image_base64} 
                    alt={`Slot ${slot + 1}`}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => handleDelete(box[slot].id)}
                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div className="absolute bottom-1 left-1 bg-blue-900/80 text-white text-xs px-2 py-1 rounded">
                    {slot + 1}
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => inputRefs[slot].current?.click()}
                  className="w-full h-24 border-2 border-dashed border-cyan-400/50 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-400 transition"
                >
                  <Upload className="w-6 h-6 text-cyan-400 mb-1" />
                  <span className="text-xs text-gray-400">Img {slot + 1}</span>
                  <input
                    type="file"
                    ref={inputRefs[slot]}
                    accept="image/*"
                    onChange={(e) => handleImageUpload(gridNumber, boxNumber, slot, e.target.files[0])}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-gray-400 text-xs text-center mt-2">3 rotating images</p>
      </div>
    );
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Material Grid Management</h2>
      <p className="text-gray-300 mb-6">Upload 3 rotating images for each box. Images will carousel automatically on the website.</p>

      {/* Material Grid 1 */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-cyan-400 mb-4">Material Grid 1 (Left Side)</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map(boxNum => (
            <GridBox key={boxNum} gridNumber={1} boxNumber={boxNum} grid={grid1} />
          ))}
        </div>
      </div>

      {/* Material Grid 2 */}
      <div>
        <h3 className="text-2xl font-bold text-cyan-400 mb-4">Material Grid 2 (Right Side)</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map(boxNum => (
            <GridBox key={boxNum} gridNumber={2} boxNumber={boxNum} grid={grid2} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default MaterialGridManagement;
