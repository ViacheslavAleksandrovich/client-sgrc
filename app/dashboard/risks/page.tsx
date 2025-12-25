'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Risk, RiskCategory, RiskStatus, RiskMatrix, RiskMitigation, MitigationType, MitigationStatus } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';

export default function RiskManagementPage() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [riskMatrix, setRiskMatrix] = useState<RiskMatrix | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showMitigationForm, setShowMitigationForm] = useState(false);
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'matrix'>('list');
  const { canEdit, canDelete } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: RiskCategory.OPERATIONAL,
    likelihood: 3,
    impact: 3,
    status: RiskStatus.IDENTIFIED,
    owner: '',
  });

  const [mitigationData, setMitigationData] = useState({
    title: '',
    description: '',
    type: MitigationType.MITIGATE,
    status: MitigationStatus.PLANNED,
    responsible: '',
    riskId: 0,
  });

  const fetchData = async () => {
    try {
      const [risksData, matrixData] = await Promise.all([
        api.getRisks(),
        api.getRiskMatrix(),
      ]);
      setRisks(risksData);
      setRiskMatrix(matrixData);
    } catch (err) {
      setError('Failed to load risks');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRisk) {
        await api.updateRisk(editingRisk.id, formData);
      } else {
        await api.createRisk(formData);
      }
      setShowForm(false);
      setEditingRisk(null);
      resetForm();
      fetchData();
    } catch (err) {
      setError('Failed to save risk');
      console.error(err);
    }
  };

  const handleMitigationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMitigation(mitigationData);
      setShowMitigationForm(false);
      setMitigationData({
        title: '',
        description: '',
        type: MitigationType.MITIGATE,
        status: MitigationStatus.PLANNED,
        responsible: '',
        riskId: 0,
      });
      fetchData();
    } catch (err) {
      setError('Failed to save mitigation');
      console.error(err);
    }
  };

  const handleEdit = (risk: Risk) => {
    setEditingRisk(risk);
    setFormData({
      title: risk.title,
      description: risk.description,
      category: risk.category,
      likelihood: risk.likelihood,
      impact: risk.impact,
      status: risk.status,
      owner: risk.owner || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this risk?')) return;
    try {
      await api.deleteRisk(id);
      fetchData();
    } catch (err) {
      setError('Failed to delete risk');
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: RiskCategory.OPERATIONAL,
      likelihood: 3,
      impact: 3,
      status: RiskStatus.IDENTIFIED,
      owner: '',
    });
  };

  const getRiskLevelColor = (score: number) => {
    if (score <= 4) return 'bg-green-100 text-green-800';
    if (score <= 9) return 'bg-yellow-100 text-yellow-800';
    if (score <= 16) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getRiskLevelLabel = (score: number) => {
    if (score <= 4) return 'Low';
    if (score <= 9) return 'Medium';
    if (score <= 16) return 'High';
    return 'Critical';
  };

  const getStatusBadge = (status: RiskStatus) => {
    const colors: Record<RiskStatus, string> = {
      [RiskStatus.IDENTIFIED]: 'bg-blue-100 text-blue-800',
      [RiskStatus.ASSESSED]: 'bg-purple-100 text-purple-800',
      [RiskStatus.MITIGATING]: 'bg-yellow-100 text-yellow-800',
      [RiskStatus.ACCEPTED]: 'bg-gray-100 text-gray-800',
      [RiskStatus.CLOSED]: 'bg-green-100 text-green-800',
    };
    return colors[status];
  };

  const getCategoryLabel = (category: RiskCategory) => {
    const labels: Record<RiskCategory, string> = {
      [RiskCategory.OPERATIONAL]: 'Operational',
      [RiskCategory.TECHNICAL]: 'Technical',
      [RiskCategory.COMPLIANCE]: 'Compliance',
      [RiskCategory.STRATEGIC]: 'Strategic',
      [RiskCategory.FINANCIAL]: 'Financial',
      [RiskCategory.REPUTATIONAL]: 'Reputational',
    };
    return labels[category];
  };

  const getMatrixCellColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score <= 4) return 'bg-green-200';
    if (score <= 9) return 'bg-yellow-200';
    if (score <= 16) return 'bg-orange-200';
    return 'bg-red-200';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading risks...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Risk Management</h2>
          <p className="text-gray-600">Identify, assess, and mitigate security risks</p>
        </div>
        <div className="flex space-x-3">
          {/* Tab Buttons */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-1 rounded-md text-sm ${
                activeTab === 'list' ? 'bg-white shadow' : ''
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-4 py-1 rounded-md text-sm ${
                activeTab === 'matrix' ? 'bg-white shadow' : ''
              }`}
            >
              Risk Matrix
            </button>
          </div>
          {canEdit() && (
            <button
              onClick={() => {
                setEditingRisk(null);
                resetForm();
                setShowForm(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              + New Risk
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>
      )}

      {/* Risk Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingRisk ? 'Edit Risk' : 'Identify New Risk'}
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
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as RiskCategory })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    {Object.values(RiskCategory).map((cat) => (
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
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as RiskStatus })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value={RiskStatus.IDENTIFIED}>Identified</option>
                    <option value={RiskStatus.ASSESSED}>Assessed</option>
                    <option value={RiskStatus.MITIGATING}>Mitigating</option>
                    <option value={RiskStatus.ACCEPTED}>Accepted</option>
                    <option value={RiskStatus.CLOSED}>Closed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Likelihood (1-5)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formData.likelihood}
                    onChange={(e) => setFormData({ ...formData, likelihood: parseInt(e.target.value) })}
                    className="mt-1 w-full"
                  />
                  <div className="text-center text-sm text-gray-600">
                    {formData.likelihood} - {['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'][formData.likelihood - 1]}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Impact (1-5)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formData.impact}
                    onChange={(e) => setFormData({ ...formData, impact: parseInt(e.target.value) })}
                    className="mt-1 w-full"
                  />
                  <div className="text-center text-sm text-gray-600">
                    {formData.impact} - {['Negligible', 'Minor', 'Moderate', 'Major', 'Severe'][formData.impact - 1]}
                  </div>
                </div>
              </div>
              <div className="text-center p-2 rounded-md" style={{ backgroundColor: getRiskLevelColor(formData.likelihood * formData.impact).split(' ')[0].replace('bg-', '') }}>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskLevelColor(formData.likelihood * formData.impact)}`}>
                  Risk Score: {formData.likelihood * formData.impact} ({getRiskLevelLabel(formData.likelihood * formData.impact)})
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Owner</label>
                <input
                  type="text"
                  value={formData.owner}
                  onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingRisk(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingRisk ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mitigation Form Modal */}
      {showMitigationForm && selectedRisk && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4">
              Add Mitigation for: {selectedRisk.title}
            </h3>
            <form onSubmit={handleMitigationSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  value={mitigationData.title}
                  onChange={(e) => setMitigationData({ ...mitigationData, title: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={mitigationData.description}
                  onChange={(e) => setMitigationData({ ...mitigationData, description: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={mitigationData.type}
                    onChange={(e) => setMitigationData({ ...mitigationData, type: e.target.value as MitigationType })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value={MitigationType.AVOID}>Avoid</option>
                    <option value={MitigationType.TRANSFER}>Transfer</option>
                    <option value={MitigationType.MITIGATE}>Mitigate</option>
                    <option value={MitigationType.ACCEPT}>Accept</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={mitigationData.status}
                    onChange={(e) => setMitigationData({ ...mitigationData, status: e.target.value as MitigationStatus })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value={MitigationStatus.PLANNED}>Planned</option>
                    <option value={MitigationStatus.IN_PROGRESS}>In Progress</option>
                    <option value={MitigationStatus.COMPLETED}>Completed</option>
                    <option value={MitigationStatus.CANCELLED}>Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Responsible</label>
                <input
                  type="text"
                  value={mitigationData.responsible}
                  onChange={(e) => setMitigationData({ ...mitigationData, responsible: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowMitigationForm(false);
                    setSelectedRisk(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Add Mitigation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Risk Matrix View */}
      {activeTab === 'matrix' && riskMatrix && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Risk Matrix (Likelihood × Impact)</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2"></th>
                  {riskMatrix.labels.impact.map((label, i) => (
                    <th key={i} className="p-2 text-center text-sm font-medium text-gray-600">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {riskMatrix.labels.likelihood.map((label, likelihoodIdx) => (
                  <tr key={likelihoodIdx}>
                    <td className="p-2 text-sm font-medium text-gray-600 text-right pr-4">
                      {label}
                    </td>
                    {riskMatrix.matrix[likelihoodIdx].map((count, impactIdx) => (
                      <td
                        key={impactIdx}
                        className={`p-4 text-center border ${getMatrixCellColor(
                          likelihoodIdx + 1,
                          impactIdx + 1
                        )}`}
                      >
                        <div className="font-bold text-lg">{count}</div>
                        <div className="text-xs text-gray-600">
                          Score: {(likelihoodIdx + 1) * (impactIdx + 1)}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center space-x-4 mt-4">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-200 mr-2"></div>
              <span className="text-sm">Low (1-4)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-yellow-200 mr-2"></div>
              <span className="text-sm">Medium (5-9)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-orange-200 mr-2"></div>
              <span className="text-sm">High (10-16)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-200 mr-2"></div>
              <span className="text-sm">Critical (20-25)</span>
            </div>
          </div>
        </div>
      )}

      {/* Risk List View */}
      {activeTab === 'list' && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Risk
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Mitigations
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {risks.map((risk) => (
                <tr key={risk.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{risk.title}</div>
                    <div className="text-sm text-gray-500 truncate max-w-md">
                      {risk.description}
                    </div>
                    {risk.owner && (
                      <div className="text-xs text-gray-400">Owner: {risk.owner}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getCategoryLabel(risk.category)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getRiskLevelColor(
                        risk.riskScore
                      )}`}
                    >
                      {risk.riskScore} ({getRiskLevelLabel(risk.riskScore)})
                    </span>
                    <div className="text-xs text-gray-400 mt-1">
                      L:{risk.likelihood} × I:{risk.impact}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(
                        risk.status
                      )}`}
                    >
                      {risk.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="text-gray-600">
                      {risk.mitigations?.length || 0} mitigation(s)
                    </span>
                    {canEdit() && (
                      <button
                        onClick={() => {
                          setSelectedRisk(risk);
                          setMitigationData({ ...mitigationData, riskId: risk.id });
                          setShowMitigationForm(true);
                        }}
                        className="ml-2 text-blue-600 hover:text-blue-800 text-xs"
                      >
                        + Add
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    {canEdit() && (
                      <button
                        onClick={() => handleEdit(risk)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                    )}
                    {canDelete() && (
                      <button
                        onClick={() => handleDelete(risk.id)}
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
          {risks.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No risks found. {canEdit() && 'Click "New Risk" to identify one.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
