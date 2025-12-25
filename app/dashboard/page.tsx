'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { GovernanceStats, RiskStats, ComplianceStats } from '@/lib/types';
import Link from 'next/link';

export default function DashboardPage() {
  const [govStats, setGovStats] = useState<GovernanceStats | null>(null);
  const [riskStats, setRiskStats] = useState<RiskStats | null>(null);
  const [compStats, setCompStats] = useState<ComplianceStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [gov, risk, comp] = await Promise.all([
          api.getGovernanceStats(),
          api.getRiskStats(),
          api.getComplianceStats(),
        ]);
        setGovStats(gov);
        setRiskStats(risk);
        setCompStats(comp);
      } catch (err) {
        setError('Failed to load dashboard statistics');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">
          Security Governance, Risk Management & Compliance at a glance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Governance Stats */}
        <Link href="/dashboard/governance" className="block">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Governance</h3>
              <span className="text-2xl">📋</span>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Policies</span>
                <span className="font-bold text-xl">{govStats?.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active</span>
                <span className="text-green-600 font-medium">{govStats?.active || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Draft</span>
                <span className="text-yellow-600 font-medium">{govStats?.draft || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Archived</span>
                <span className="text-gray-500 font-medium">{govStats?.archived || 0}</span>
              </div>
            </div>
          </div>
        </Link>

        {/* Risk Stats */}
        <Link href="/dashboard/risks" className="block">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Risk Management</h3>
              <span className="text-2xl">⚠️</span>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Risks</span>
                <span className="font-bold text-xl">{riskStats?.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg Risk Score</span>
                <span className="font-medium">{riskStats?.averageRiskScore || 0}</span>
              </div>
              <div className="grid grid-cols-4 gap-1 mt-2">
                <div className="text-center">
                  <div className="text-xs text-gray-500">Low</div>
                  <div className="bg-green-100 text-green-800 rounded px-1">
                    {riskStats?.byRiskLevel.low || 0}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500">Med</div>
                  <div className="bg-yellow-100 text-yellow-800 rounded px-1">
                    {riskStats?.byRiskLevel.medium || 0}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500">High</div>
                  <div className="bg-orange-100 text-orange-800 rounded px-1">
                    {riskStats?.byRiskLevel.high || 0}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500">Crit</div>
                  <div className="bg-red-100 text-red-800 rounded px-1">
                    {riskStats?.byRiskLevel.critical || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Compliance Stats */}
        <Link href="/dashboard/compliance" className="block">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Compliance</h3>
              <span className="text-2xl">✅</span>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Checks</span>
                <span className="font-bold text-xl">{compStats?.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Compliant</span>
                <span className="text-green-600 font-medium">{compStats?.compliant || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Non-Compliant</span>
                <span className="text-red-600 font-medium">{compStats?.nonCompliant || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Partial</span>
                <span className="text-yellow-600 font-medium">{compStats?.partial || 0}</span>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* SGRC Cycle Diagram */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">SGRC Cycle</h3>
        <div className="flex items-center justify-center space-x-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-2">📋</div>
            <div className="font-medium">Governance</div>
            <div className="text-sm text-gray-600">Define Policies</div>
          </div>
          <div className="text-2xl text-gray-400">→</div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-4xl mb-2">⚠️</div>
            <div className="font-medium">Risk</div>
            <div className="text-sm text-gray-600">Identify & Assess</div>
          </div>
          <div className="text-2xl text-gray-400">→</div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-4xl mb-2">✅</div>
            <div className="font-medium">Compliance</div>
            <div className="text-sm text-gray-600">Verify & Report</div>
          </div>
          <div className="text-2xl text-gray-400">↺</div>
        </div>
        <p className="text-center text-gray-600 mt-4 text-sm">
          The SGRC cycle ensures continuous improvement: Define security policies (Governance),
          identify and mitigate risks (Risk Management), then verify compliance (Compliance).
        </p>
      </div>
    </div>
  );
}
