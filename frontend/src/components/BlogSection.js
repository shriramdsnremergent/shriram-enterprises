import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Calendar, Eye } from 'lucide-react';

function BlogSection() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axiosInstance.get('/blog');
      setPosts(response.data.slice(0, 3)); // Show only 3 latest posts
    } catch (error) {
      console.error('Error fetching blog posts:', error);
    }
  };

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-blue-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">
          Latest News & Updates
        </h2>
        <div className="w-24 h-1 bg-cyan-400 mx-auto mb-12"></div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-2xl overflow-hidden hover:border-cyan-400 transition transform hover:scale-105"
            >
              {post.image_base64 && (
                <img
                  src={post.image_base64}
                  alt={post.title}
                  className="w-full h-48 object-cover"
                />
              )}
              {post.video_url && (
                <div className="w-full h-48 bg-blue-900 flex items-center justify-center">
                  <iframe
                    src={post.video_url}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title={post.title}
                  ></iframe>
                </div>
              )}
              {!post.image_base64 && !post.video_url && (
                <div className="w-full h-48 bg-blue-900 flex items-center justify-center">
                  <Eye className="w-16 h-16 text-cyan-400" />
                </div>
              )}
              <div className="p-6">
                <h3 className="text-white text-xl font-bold mb-2">{post.title}</h3>
                <p className="text-gray-300 mb-4 line-clamp-3">{post.content}</p>
                <div className="flex items-center text-cyan-400 text-sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(post.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default BlogSection;
