import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Plus, Trash2 } from 'lucide-react';

function BrandProductManagement() {
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState('brands');
  const brandInputRef = useRef(null);
  const productInputRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [brandsRes, productsRes] = await Promise.all([
        axiosInstance.get('/brands'),
        axiosInstance.get('/products')
      ]);
      setBrands(brandsRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const name = prompt(`Enter ${type} name:`);
      if (!name) return;

      try {
        if (type === 'brand') {
          await axiosInstance.post('/admin/brands', { name, logo_base64: reader.result, order: brands.length });
        } else {
          await axiosInstance.post('/admin/products', { title: name, image_base64: reader.result, order: products.length });
        }
        fetchData();
      } catch (error) {
        console.error('Error:', error);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id, type) => {
    if (window.confirm(`Delete this ${type}?`)) {
      try {
        if (type === 'brand') {
          await axiosInstance.delete(`/admin/brands/${id}`);
        } else {
          await axiosInstance.delete(`/admin/products/${id}`);
        }
        fetchData();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Brands & Products</h2>
      
      <div className="mb-6 flex space-x-4">
        <button
          onClick={() => setTab('brands')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            tab === 'brands' ? 'bg-cyan-500 text-blue-950' : 'bg-blue-800 text-white hover:bg-blue-700'
          }`}
        >
          Brands ({brands.length})
        </button>
        <button
          onClick={() => setTab('products')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            tab === 'products' ? 'bg-cyan-500 text-blue-950' : 'bg-blue-800 text-white hover:bg-blue-700'
          }`}
        >
          Products ({products.length})
        </button>
      </div>

      {tab === 'brands' && (
        <div>
          <div className="mb-6">
            <input
              type="file"
              ref={brandInputRef}
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'brand')}
              className="hidden"
            />
            <button
              onClick={() => brandInputRef.current.click()}
              className="bg-cyan-500 text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Brand Logo</span>
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {brands.map((brand) => (
              <div key={brand.id} className="bg-white rounded-xl p-4 relative group">
                <img src={brand.logo_base64} alt={brand.name} className="w-full h-20 object-contain" />
                <p className="text-center text-sm text-gray-800 mt-2">{brand.name}</p>
                <button
                  onClick={() => handleDelete(brand.id, 'brand')}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div>
          <div className="mb-6">
            <input
              type="file"
              ref={productInputRef}
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'product')}
              className="hidden"
            />
            <button
              onClick={() => productInputRef.current.click()}
              className="bg-cyan-500 text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Product Image</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <div key={product.id} className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-4 relative group">
                <img src={product.image_base64} alt={product.title} className="w-full h-48 object-cover rounded-lg" />
                <p className="text-white text-center mt-2">{product.title}</p>
                <button
                  onClick={() => handleDelete(product.id, 'product')}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandProductManagement;
