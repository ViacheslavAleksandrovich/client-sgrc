'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { ComplianceCheck, ComplianceStatus, ComplianceReport, Policy } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';

export default function CompliancePage() {
  const [checks, setChecks] = useState<ComplianceCheck[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [editingCheck, setEditingCheck] = useState<ComplianceCheck | null>(null);
  const { canEdit, canDelete } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: ComplianceStatus.NOT_ASSESSED,
    complianceScore: 0,
    findings: '',
    recommendations: '',
    policyId: 0,
  });

  const fetchData = async () => {
    try {
      const [checksData, policiesData] = await Promise.all([
        api.getComplianceChecks(),
        api.getPolicies(),
      ]);
      setChecks(checksData);
      setPolicies(policiesData);
    } catch (err) {
      setError('Failed to load compliance data');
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
      const dataToSend = {
        ...formData,
        policyId: formData.policyId || undefined,
      };
      
      if (editingCheck) {
        await api.updateComplianceCheck(editingCheck.id, dataToSend);
      } else {
        await api.createComplianceCheck(dataToSend);
      }
      setShowForm(false);
      setEditingCheck(null);
      resetForm();
      fetchData();
    } catch (err) {
      setError('Failed to save compliance check');
      console.error(err);
    }
  };

  const handleEdit = (check: ComplianceCheck) => {
    setEditingCheck(check);
    setFormData({
      title: check.title,
      description: check.description || '',
      status: check.status,
      complianceScore: check.complianceScore,
      findings: check.findings || '',
      recommendations: check.recommendations || '',
      policyId: check.policyId || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this compliance check?')) return;
    try {
      await api.deleteComplianceCheck(id);
      fetchData();
    } catch (err) {
      setError('Failed to delete compliance check');
      console.error(err);
    }
  };

  const handleGenerateReport = async () => {
    try {
      const reportData = await api.getComplianceReport();
      setReport(reportData);
      setShowReport(true);
    } catch (err) {
      setError('Failed to generate report');
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: ComplianceStatus.NOT_ASSESSED,
      complianceScore: 0,
      findings: '',
      recommendations: '',
      policyId: 0,
    });
  };

  const getStatusBadge = (status: ComplianceStatus) => {
    const colors: Record<ComplianceStatus, string> = {
      [ComplianceStatus.COMPLIANT]: 'bg-green-100 text-green-800',
      [ComplianceStatus.NON_COMPLIANT]: 'bg-red-100 text-red-800',
      [ComplianceStatus.PARTIALLY_COMPLIANT]: 'bg-yellow-100 text-yellow-800',
      [ComplianceStatus.NOT_ASSESSED]: 'bg-gray-100 text-gray-800',
    };
    return colors[status];
  };

  const getStatusLabel = (status: ComplianceStatus) => {
    const labels: Record<ComplianceStatus, string> = {
      [ComplianceStatus.COMPLIANT]: 'Compliant',
      [ComplianceStatus.NON_COMPLIANT]: 'Non-Compliant',
      [ComplianceStatus.PARTIALLY_COMPLIANT]: 'Partially Compliant',
      [ComplianceStatus.NOT_ASSESSED]: 'Not Assessed',
    };
    return labels[status];
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading compliance data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Compliance</h2>
          <p className="text-gray-600">Verify policy compliance and generate reports</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleGenerateReport}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            📊 Generate Report
          </button>
          {canEdit() && (
            <button
              onClick={() => {
                setEditingCheck(null);
                resetForm();
                setShowForm(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              + New Check
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>
      )}

      {/* Compliance Check Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingCheck ? 'Edit Compliance Check' : 'Create New Compliance Check'}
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
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Related Policy</label>
                <select
                  value={formData.policyId}
                  onChange={(e) => setFormData({ ...formData, policyId: parseInt(e.target.value) })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value={0}>-- No Policy --</option>
                  {policies.map((policy) => (
                    <option key={policy.id} value={policy.id}>
                      {policy.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ComplianceStatus })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value={ComplianceStatus.NOT_ASSESSED}>Not Assessed</option>
                    <option value={ComplianceStatus.COMPLIANT}>Compliant</option>
                    <option value={ComplianceStatus.PARTIALLY_COMPLIANT}>Partially Compliant</option>
                    <option value={ComplianceStatus.NON_COMPLIANT}>Non-Compliant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Compliance Score (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.complianceScore}
                    onChange={(e) => setFormData({ ...formData, complianceScore: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Findings</label>
                <textarea
                  value={formData.findings}
                  onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={2}
                  placeholder="Document what was found during the assessment..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Recommendations</label>
                <textarea
                  value={formData.recommendations}
                  onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={2}
                  placeholder="Suggest improvements or corrective actions..."
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingCheck(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingCheck ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReport && report && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Compliance Report</h3>
              <button
                onClick={() => setShowReport(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* Summary Section */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h4 className="font-medium mb-3">Summary</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Total Checks</div>
                  <div className="text-2xl font-bold">{report.summary.totalChecks}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Compliance Rate</div>
                  <div className={`text-2xl font-bold ${getScoreColor(report.summary.complianceRate)}`}>
                    {report.summary.complianceRate}%
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Average Score</div>
                  <div className={`text-2xl font-bold ${getScoreColor(report.summary.averageScore)}`}>
                    {report.summary.averageScore}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Generated At</div>
                  <div className="text-sm">
                    {new Date(report.generatedAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="mb-4">
              <h4 className="font-medium mb-3">Status Breakdown</h4>
              <div className="grid grid-cols-4 gap-2">
                <div className="bg-green-50 p-3 rounded text-center">
                  <div className="text-lg font-bold text-green-600">
                    {report.summary.byStatus.compliant}
                  </div>
                  <div className="text-xs text-gray-600">Compliant</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded text-center">
                  <div className="text-lg font-bold text-yellow-600">
                    {report.summary.byStatus.partiallyCompliant}
                  </div>
                  <div className="text-xs text-gray-600">Partial</div>
                </div>
                <div className="bg-red-50 p-3 rounded text-center">
                  <div className="text-lg font-bold text-red-600">
                    {report.summary.byStatus.nonCompliant}
                  </div>
                  <div className="text-xs text-gray-600">Non-Compliant</div>
                </div>
                <div className="bg-gray-50 p-3 rounded text-center">
                  <div className="text-lg font-bold text-gray-600">
                    {report.summary.byStatus.notAssessed}
                  </div>
                  <div className="text-xs text-gray-600">Not Assessed</div>
                </div>
              </div>
            </div>

            {/* Policy Compliance */}
            {report.policyCompliance.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Compliance by Policy</h4>
                <div className="space-y-2">
                  {report.policyCompliance.map((pc, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{pc.policy}</span>
                        <span className={`font-bold ${getScoreColor(pc.complianceRate)}`}>
                          {pc.complianceRate}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {pc.compliantChecks}/{pc.totalChecks} checks compliant | Avg Score: {pc.averageScore}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className={`h-2 rounded-full ${
                            pc.complianceRate >= 90 ? 'bg-green-500' :
                            pc.complianceRate >= 70 ? 'bg-yellow-500' :
                            pc.complianceRate >= 50 ? 'bg-orange-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${pc.complianceRate}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowReport(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compliance Checks Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Compliance Check
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Policy
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {checks.map((check) => (
              <tr key={check.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{check.title}</div>
                  {check.description && (
                    <div className="text-sm text-gray-500 truncate max-w-md">
                      {check.description}
                    </div>
                  )}
                  {check.findings && (
                    <div className="text-xs text-gray-400 mt-1">
                      Findings: {check.findings.substring(0, 50)}...
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {check.policy?.title || '—'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(
                      check.status
                    )}`}
                  >
                    {getStatusLabel(check.status)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-lg font-bold ${getScoreColor(check.complianceScore)}`}>
                    {check.complianceScore}%
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  {canEdit() && (
                    <button
                      onClick={() => handleEdit(check)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </button>
                  )}
                  {canDelete() && (
                    <button
                      onClick={() => handleDelete(check.id)}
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
        {checks.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No compliance checks found. {canEdit() && 'Click "New Check" to create one.'}
          </div>
        )}
      </div>
    </div>
  );
}
