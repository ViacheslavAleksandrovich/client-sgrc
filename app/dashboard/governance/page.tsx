'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Policy, PolicyStatus, PolicyCategory } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';

export default function GovernancePage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const { canEdit, canDelete } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: PolicyCategory.ACCESS_CONTROL,
    status: PolicyStatus.DRAFT,
    version: '1.0',
  });

  const fetchPolicies = async () => {
    try {
      const data = await api.getPolicies();
      setPolicies(data);
    } catch (err) {
      setError('Failed to load policies');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPolicy) {
        await api.updatePolicy(editingPolicy.id, formData);
      } else {
        await api.createPolicy(formData);
      }
      setShowForm(false);
      setEditingPolicy(null);
      resetForm();
      fetchPolicies();
    } catch (err) {
      setError('Failed to save policy');
      console.error(err);
    }
  };

  const handleEdit = (policy: Policy) => {
    setEditingPolicy(policy);
    setFormData({
      title: policy.title,
      description: policy.description,
      category: policy.category,
      status: policy.status,
      version: policy.version || '1.0',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this policy?')) return;
    try {
      await api.deletePolicy(id);
      fetchPolicies();
    } catch (err) {
      setError('Failed to delete policy');
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: PolicyCategory.ACCESS_CONTROL,
      status: PolicyStatus.DRAFT,
      version: '1.0',
    });
  };

  const getStatusBadge = (status: PolicyStatus) => {
    const colors = {
      [PolicyStatus.ACTIVE]: 'bg-green-100 text-green-800',
      [PolicyStatus.DRAFT]: 'bg-yellow-100 text-yellow-800',
      [PolicyStatus.ARCHIVED]: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryLabel = (category: PolicyCategory) => {
    const labels = {
      [PolicyCategory.ACCESS_CONTROL]: 'Access Control',
      [PolicyCategory.DATA_PROTECTION]: 'Data Protection',
      [PolicyCategory.INCIDENT_RESPONSE]: 'Incident Response',
      [PolicyCategory.BUSINESS_CONTINUITY]: 'Business Continuity',
      [PolicyCategory.SECURITY_AWARENESS]: 'Security Awareness',
      [PolicyCategory.NETWORK_SECURITY]: 'Network Security',
    };
    return labels[category] || category;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading policies...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Governance</h2>
          <p className="text-gray-600">Manage security policies and guidelines</p>
        </div>
        {canEdit() && (
          <button
            onClick={() => {
              setEditingPolicy(null);
              resetForm();
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            + New Policy
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>
      )}

      {/* Policy Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingPolicy ? 'Edit Policy' : 'Create New Policy'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={4}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as PolicyCategory })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  {Object.values(PolicyCategory).map((cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryLabel(cat)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as PolicyStatus })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value={PolicyStatus.DRAFT}>Draft</option>
                  <option value={PolicyStatus.ACTIVE}>Active</option>
                  <option value={PolicyStatus.ARCHIVED}>Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Version</label>
                <input
                  type="text"
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPolicy(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingPolicy ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Policies Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Policy
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Version
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {policies.map((policy) => (
              <tr key={policy.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{policy.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-md">
                    {policy.description}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getCategoryLabel(policy.category)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(
                      policy.status
                    )}`}
                  >
                    {policy.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  v{policy.version || '1.0'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  {canEdit() && (
                    <button
                      onClick={() => handleEdit(policy)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </button>
                  )}
                  {canDelete() && (
                    <button
                      onClick={() => handleDelete(policy.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {policies.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No policies found. {canEdit() && 'Click "New Policy" to create one.'}
          </div>
        )}
      </div>
    </div>
  );
}
