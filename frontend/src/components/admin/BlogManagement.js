import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Plus, Edit, Trash2 } from 'lucide-react';

function BlogManagement() {
  const [posts, setPosts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', video_url: '', is_active: true });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axiosInstance.get('/admin/blog');
      setPosts(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axiosInstance.put(`/admin/blog/${editingId}`, formData);
      } else {
        await axiosInstance.post('/admin/blog', formData);
      }
      fetchPosts();
      setShowForm(false);
      setEditingId(null);
      setFormData({ title: '', content: '', video_url: '', is_active: true });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (post) => {
    setFormData({ title: post.title, content: post.content, video_url: post.video_url, is_active: post.is_active });
    setEditingId(post.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this post?')) {
      try {
        await axiosInstance.delete(`/admin/blog/${id}`);
        fetchPosts();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Blog & News</h2>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ title: '', content: '', video_url: '', is_active: true }); }}
          className="bg-cyan-500 text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Post</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingId ? 'Edit' : 'Add'} Post</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Content</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                rows="6"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              ></textarea>
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Video URL (Optional - Instagram embed)</label>
              <input
                type="url"
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
                placeholder="https://www.instagram.com/..."
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-5 h-5 mr-2"
              />
              <label className="text-white font-semibold">Active (Show on website)</label>
            </div>
            <div className="flex space-x-4">
              <button type="submit" className="bg-cyan-500 text-blue-950 px-6 py-2 rounded-lg font-semibold hover:bg-cyan-400">
                {editingId ? 'Update' : 'Add'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="bg-gray-600 text-white px-6 py-2 rounded-lg">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
            <div className="flex justify-between mb-4">
              <h3 className="text-white font-bold">{post.title}</h3>
              <div className="flex space-x-2">
                <button onClick={() => handleEdit(post)} className="text-cyan-400 hover:text-cyan-300">
                  <Edit className="w-5 h-5" />
                </button>
                <button onClick={() => handleDelete(post.id)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-gray-300 mb-2 line-clamp-3">{post.content}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <span>{new Date(post.created_at).toLocaleDateString()}</span>
              <span className={`px-2 py-1 rounded ${post.is_active ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                {post.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BlogManagement;
