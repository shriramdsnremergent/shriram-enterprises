import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Users, Wrench, MessageSquare, CheckCircle } from 'lucide-react';

function DashboardHome() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axiosInstance.get('/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!stats) {
    return <div className="text-white">Loading...</div>;
  }

  const statCards = [
    {
      title: 'Total Enquiries',
      value: stats.total_enquiries,
      icon: <MessageSquare className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      badge: `${stats.new_enquiries} New`
    },
    {
      title: 'Pending Electricians',
      value: stats.pending_electricians,
      icon: <Wrench className="w-8 h-8" />,
      color: 'from-yellow-500 to-yellow-600',
      badge: 'Needs Review'
    },
    {
      title: 'Approved Electricians',
      value: stats.approved_electricians,
      icon: <CheckCircle className="w-8 h-8" />,
      color: 'from-green-500 to-green-600',
      badge: 'Active'
    }
  ];

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Dashboard Overview</h2>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 text-white transform hover:scale-105 transition shadow-lg`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-lg">
                {stat.icon}
              </div>
              {stat.badge && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
                  {stat.badge}
                </span>
              )}
            </div>
            <h3 className="text-4xl font-bold mb-2">{stat.value}</h3>
            <p className="text-white/80 font-medium">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/admin/enquiries"
              className="block bg-blue-800 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition"
            >
              View Enquiries →
            </a>
            <a
              href="/admin/electricians"
              className="block bg-blue-800 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition"
            >
              Review Electrician Applications →
            </a>
            <a
              href="/admin/content"
              className="block bg-blue-800 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition"
            >
              Update Website Content →
            </a>
          </div>
        </div>

        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">System Info</h3>
          <div className="space-y-3 text-gray-300">
            <p><span className="font-semibold">Status:</span> <span className="text-green-400">● Online</span></p>
            <p><span className="font-semibold">Last Updated:</span> {new Date().toLocaleString()}</p>
            <p><span className="font-semibold">Version:</span> 1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardHome;
