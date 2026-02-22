import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Check, X, Eye } from 'lucide-react';

function ElectricianManagement() {
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [tab, setTab] = useState('pending');
  const [selectedElectrician, setSelectedElectrician] = useState(null);

  useEffect(() => {
    fetchElectricians();
  }, []);

  const fetchElectricians = async () => {
    try {
      const [pendingRes, approvedRes] = await Promise.all([
        axiosInstance.get('/admin/electricians/pending'),
        axiosInstance.get('/admin/electricians/approved')
      ]);
      setPending(pendingRes.data);
      setApproved(approvedRes.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axiosInstance.put(`/admin/electricians/${id}/status?status=approved`);
      fetchElectricians();
      setSelectedElectrician(null);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleReject = async (id) => {
    try {
      await axiosInstance.put(`/admin/electricians/${id}/status?status=rejected`);
      fetchElectricians();
      setSelectedElectrician(null);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const ElectricianTable = ({ data, isPending }) => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-blue-800">
          <tr>
            <th className="px-6 py-4 text-left text-white font-semibold">Photo</th>
            <th className="px-6 py-4 text-left text-white font-semibold">Name</th>
            <th className="px-6 py-4 text-left text-white font-semibold">Phone</th>
            <th className="px-6 py-4 text-left text-white font-semibold">WhatsApp</th>
            <th className="px-6 py-4 text-left text-white font-semibold">Experience</th>
            <th className="px-6 py-4 text-left text-white font-semibold">Submitted</th>
            <th className="px-6 py-4 text-left text-white font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((elec) => (
            <tr key={elec.id} className="border-t border-cyan-400/20 hover:bg-blue-800/30">
              <td className="px-6 py-4">
                {elec.photo_base64 && (
                  <img src={elec.photo_base64} alt={elec.name} className="w-12 h-12 rounded-full object-cover" />
                )}
              </td>
              <td className="px-6 py-4 text-white">{elec.name}</td>
              <td className="px-6 py-4 text-white">{elec.phone_number}</td>
              <td className="px-6 py-4 text-gray-300">{elec.whatsapp_number}</td>
              <td className="px-6 py-4 text-gray-300">{elec.experience_years || '-'} years</td>
              <td className="px-6 py-4 text-gray-300">{new Date(elec.submitted_at).toLocaleDateString()}</td>
              <td className="px-6 py-4">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedElectrician(elec)}
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-500 transition"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  {isPending && (
                    <>
                      <button
                        onClick={() => handleApprove(elec.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReject(elec.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-500 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Electrician Registrations</h2>
      
      <div className="mb-6 flex space-x-4">
        <button
          onClick={() => setTab('pending')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            tab === 'pending' ? 'bg-cyan-500 text-blue-950' : 'bg-blue-800 text-white hover:bg-blue-700'
          }`}
        >
          Pending ({pending.length})
        </button>
        <button
          onClick={() => setTab('approved')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            tab === 'approved' ? 'bg-cyan-500 text-blue-950' : 'bg-blue-800 text-white hover:bg-blue-700'
          }`}
        >
          Approved ({approved.length})
        </button>
      </div>

      <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl overflow-hidden">
        {tab === 'pending' ? (
          <ElectricianTable data={pending} isPending={true} />
        ) : (
          <ElectricianTable data={approved} isPending={false} />
        )}
      </div>

      {selectedElectrician && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-blue-900 border-2 border-cyan-400/50 rounded-2xl max-w-2xl w-full p-8 relative max-h-screen overflow-y-auto">
            <button
              onClick={() => setSelectedElectrician(null)}
              className="absolute top-4 right-4 text-white hover:text-cyan-400"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h3 className="text-2xl font-bold text-white mb-6">Electrician Details</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                {selectedElectrician.photo_base64 && (
                  <img src={selectedElectrician.photo_base64} alt={selectedElectrician.name} className="w-full h-64 object-cover rounded-lg mb-4" />
                )}
                <div className="space-y-3 text-gray-300">
                  <p><span className="font-semibold text-white">Name:</span> {selectedElectrician.name}</p>
                  <p><span className="font-semibold text-white">Age:</span> {selectedElectrician.age || '-'}</p>
                  <p><span className="font-semibold text-white">Experience:</span> {selectedElectrician.experience_years || '-'} years</p>
                </div>
              </div>
              
              <div className="space-y-3 text-gray-300">
                <p><span className="font-semibold text-white">Phone:</span> {selectedElectrician.phone_number}</p>
                <p><span className="font-semibold text-white">WhatsApp:</span> {selectedElectrician.whatsapp_number}</p>
                <p><span className="font-semibold text-white">Alternate:</span> {selectedElectrician.alternate_phone}</p>
                <p><span className="font-semibold text-white">Email:</span> {selectedElectrician.email || '-'}</p>
                <p><span className="font-semibold text-white">Instagram:</span> {selectedElectrician.instagram_id || '-'}</p>
                <p><span className="font-semibold text-white">Address:</span> {selectedElectrician.address || '-'}</p>
              </div>
            </div>
            
            {selectedElectrician.status === 'pending' && (
              <div className="mt-6 flex space-x-4">
                <button
                  onClick={() => handleApprove(selectedElectrician.id)}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-500 transition"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(selectedElectrician.id)}
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-500 transition"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ElectricianManagement;
