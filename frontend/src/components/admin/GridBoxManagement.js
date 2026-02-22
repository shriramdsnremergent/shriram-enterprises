import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Plus, Trash2 } from 'lucide-react';

function GridBoxManagement() {
  const [boxes, setBoxes] = useState({ left: [], right: [] });
  const leftInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const rightInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    fetchBoxes();
  }, []);

  const fetchBoxes = async () => {
    try {
      const response = await axiosInstance.get('/gridboxes');
      const leftBoxes = response.data.filter(b => b.position === 'left').sort((a, b) => a.order - b.order);
      const rightBoxes = response.data.filter(b => b.position === 'right').sort((a, b) => a.order - b.order);
      setBoxes({ left: leftBoxes, right: rightBoxes });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleImageUpload = async (e, position, order) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await axiosInstance.post('/admin/gridboxes', { 
          image_base64: reader.result, 
          position, 
          order 
        });
        fetchBoxes();
      } catch (error) {
        console.error('Error:', error);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this image?')) {
      try {
        await axiosInstance.delete(`/admin/gridboxes/${id}`);
        fetchBoxes();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const GridBoxSlot = ({ box, position, order, inputRef }) => (
    <div className="relative bg-blue-800/50 border-2 border-dashed border-cyan-400/50 rounded-xl p-4 aspect-square group">
      {box ? (
        <>
          <img src={box.image_base64} alt={`${position} ${order}`} className="w-full h-full object-cover rounded-lg" />
          <button
            onClick={() => handleDelete(box.id)}
            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full cursor-pointer" onClick={() => inputRef.current?.click()}>
          <Plus className="w-12 h-12 text-cyan-400 mb-2" />
          <p className="text-gray-400 text-sm">Upload Image</p>
          <input
            type="file"
            ref={inputRef}
            accept="image/*"
            onChange={(e) => handleImageUpload(e, position, order)}
            className="hidden"
          />
        </div>
      )}
    </div>
  );

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Grid Box Management</h2>
      <p className="text-gray-300 mb-6">Manage left and right side grid boxes (5 boxes each, 2x2 size)</p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Grid Boxes */}
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Left Side (5 Boxes)</h3>
          <div className="space-y-4">
            {[0, 1, 2, 3, 4].map(idx => (
              <GridBoxSlot
                key={`left-${idx}`}
                box={boxes.left.find(b => b.order === idx)}
                position="left"
                order={idx}
                inputRef={leftInputRefs[idx]}
              />
            ))}
          </div>
        </div>

        {/* Right Grid Boxes */}
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Right Side (5 Boxes)</h3>
          <div className="space-y-4">
            {[0, 1, 2, 3, 4].map(idx => (
              <GridBoxSlot
                key={`right-${idx}`}
                box={boxes.right.find(b => b.order === idx)}
                position="right"
                order={idx}
                inputRef={rightInputRefs[idx]}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GridBoxManagement;
