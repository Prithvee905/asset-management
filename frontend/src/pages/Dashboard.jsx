import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { Plus } from 'lucide-react';

const Dashboard = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  // Filters
  const [filterBase, setFilterBase] = useState('');
  const [filterType, setFilterType] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ assetName: '', type: 'vehicle', quantity: 0, base: '', status: 'active' });

  const fetchAssets = async () => {
    try {
      let query = '';
      if (filterBase) query += `?base=${filterBase}`;
      if (filterType) query += filterBase ? `&type=${filterType}` : `?type=${filterType}`;
      
      const { data } = await api.get(`/assets${query}`);
      setAssets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [filterBase, filterType]);

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assets', formData);
      setIsModalOpen(false);
      fetchAssets();
      setFormData({ assetName: '', type: 'vehicle', quantity: 0, base: '', status: 'active' });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to create asset');
    }
  };

  if (loading) return <div>Loading command center data...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Asset Directory</h2>
        
        {['Admin', 'Logistics Officer'].includes(user?.role) && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center shadow"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Asset
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex space-x-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1 uppercase font-semibold">Filter by Base</label>
          <input 
            type="text" 
            placeholder="e.g. Fort Bragg"
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-blue-500"
            value={filterBase}
            onChange={(e) => setFilterBase(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1 uppercase font-semibold">Filter by Type</label>
          <select 
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-blue-500 min-w-[150px]"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="vehicle">Vehicle</option>
            <option value="weapon">Weapon</option>
            <option value="ammo">Ammunition</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asset Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {assets.map((asset) => (
              <tr key={asset._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{asset.assetName}</td>
                <td className="px-6 py-4 whitespace-nowrap capitalize text-gray-600">{asset.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">{asset.base}</td>
                <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">{asset.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    asset.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {asset.status}
                  </span>
                </td>
              </tr>
            ))}
            {assets.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No assets found matching criteria.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register New Asset">
        <form onSubmit={handleCreateAsset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Asset Nomenclature</label>
            <input required type="text" className="w-full border-gray-300 border rounded-md px-3 py-2" 
              value={formData.assetName} onChange={e => setFormData({...formData, assetName: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option value="vehicle">Vehicle</option>
              <option value="weapon">Weapon</option>
              <option value="ammo">Ammunition</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Initial Quantity</label>
            <input required type="number" min="0" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Base</label>
            <input required type="text" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.base} onChange={e => setFormData({...formData, base: e.target.value})} />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Register</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
