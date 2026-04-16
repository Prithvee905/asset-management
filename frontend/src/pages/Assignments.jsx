import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { Users } from 'lucide-react';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ assetId: '', assignedTo: '', quantity: 1 });

  const fetchData = async () => {
    try {
      const [{ data: asData }, { data: aData }] = await Promise.all([
        api.get('/assignments'),
        api.get('/assets')
      ]);
      setAssignments(asData);
      setAssets(aData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments', formData);
      setIsModalOpen(false);
      fetchData();
      setFormData({ assetId: '', assignedTo: '', quantity: 1 });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record assignment');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Personnel Assignments Log</h2>
        {['Admin', 'Base Commander'].includes(user?.role) && (
          <button onClick={() => setIsModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center">
            <Users className="w-5 h-5 mr-2" /> Assign Asset
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deployed To</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity (Depleted)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date/Time</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {assignments.map(a => (
              <tr key={a._id}>
                <td className="px-6 py-4 whitespace-nowrap">{a.assetId?.assetName || 'Unknown'}</td>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{a.assignedTo}</td>
                <td className="px-6 py-4 whitespace-nowrap text-orange-600">-{a.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(a.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Assign Asset to Personnel">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Asset to Deploy</label>
            <select required className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.assetId} onChange={e => setFormData({...formData, assetId: e.target.value})}>
              <option value="">-- Select Asset --</option>
              {assets.map(a => <option key={a._id} value={a._id}>{a.assetName} ({a.quantity} available at {a.base})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Personnel ID / Name</label>
            <input required type="text" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})} placeholder="e.g. Sgt. Johnson" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
            <input required type="number" min="1" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-md">Assign</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Assignments;
