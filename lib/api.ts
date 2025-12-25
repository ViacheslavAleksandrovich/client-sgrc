import axios, { AxiosInstance } from 'axios';
import {
  AuthResponse,
  User,
  Policy,
  Risk,
  RiskMitigation,
  ComplianceCheck,
  GovernanceStats,
  RiskStats,
  RiskMatrix,
  ComplianceStats,
  ComplianceReport,
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('sgrc_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('sgrc_token');
            localStorage.removeItem('sgrc_user');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // ==================== AUTH ====================
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await this.api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  }

  async register(email: string, password: string, name: string, role?: string): Promise<AuthResponse> {
    const { data } = await this.api.post<AuthResponse>('/auth/register', { email, password, name, role });
    return data;
  }

  async getProfile(): Promise<User> {
    const { data } = await this.api.get<User>('/auth/profile');
    return data;
  }

  // ==================== USERS ====================
  async getUsers(): Promise<User[]> {
    const { data } = await this.api.get<User[]>('/users');
    return data;
  }

  async getUser(id: number): Promise<User> {
    const { data } = await this.api.get<User>(`/users/${id}`);
    return data;
  }

  async createUser(userData: Partial<User> & { password: string }): Promise<User> {
    const { data } = await this.api.post<User>('/users', userData);
    return data;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    const { data } = await this.api.put<User>(`/users/${id}`, userData);
    return data;
  }

  async deleteUser(id: number): Promise<void> {
    await this.api.delete(`/users/${id}`);
  }

  // ==================== GOVERNANCE (POLICIES) ====================
  async getPolicies(): Promise<Policy[]> {
    const { data } = await this.api.get<Policy[]>('/governance/policies');
    return data;
  }

  async getPolicy(id: number): Promise<Policy> {
    const { data } = await this.api.get<Policy>(`/governance/policies/${id}`);
    return data;
  }

  async createPolicy(policyData: Partial<Policy>): Promise<Policy> {
    const { data } = await this.api.post<Policy>('/governance/policies', policyData);
    return data;
  }

  async updatePolicy(id: number, policyData: Partial<Policy>): Promise<Policy> {
    const { data } = await this.api.put<Policy>(`/governance/policies/${id}`, policyData);
    return data;
  }

  async deletePolicy(id: number): Promise<void> {
    await this.api.delete(`/governance/policies/${id}`);
  }

  async getGovernanceStats(): Promise<GovernanceStats> {
    const { data } = await this.api.get<GovernanceStats>('/governance/policies/stats');
    return data;
  }

  // ==================== RISK MANAGEMENT ====================
  async getRisks(): Promise<Risk[]> {
    const { data } = await this.api.get<Risk[]>('/risk-management/risks');
    return data;
  }

  async getRisk(id: number): Promise<Risk> {
    const { data } = await this.api.get<Risk>(`/risk-management/risks/${id}`);
    return data;
  }

  async createRisk(riskData: Partial<Risk>): Promise<Risk> {
    const { data } = await this.api.post<Risk>('/risk-management/risks', riskData);
    return data;
  }

  async updateRisk(id: number, riskData: Partial<Risk>): Promise<Risk> {
    const { data } = await this.api.put<Risk>(`/risk-management/risks/${id}`, riskData);
    return data;
  }

  async deleteRisk(id: number): Promise<void> {
    await this.api.delete(`/risk-management/risks/${id}`);
  }

  async getRiskStats(): Promise<RiskStats> {
    const { data } = await this.api.get<RiskStats>('/risk-management/risks/stats');
    return data;
  }

  async getRiskMatrix(): Promise<RiskMatrix> {
    const { data } = await this.api.get<RiskMatrix>('/risk-management/risks/matrix');
    return data;
  }

  // ==================== MITIGATIONS ====================
  async getMitigations(riskId: number): Promise<RiskMitigation[]> {
    const { data } = await this.api.get<RiskMitigation[]>(`/risk-management/risks/${riskId}/mitigations`);
    return data;
  }

  async createMitigation(mitigationData: Partial<RiskMitigation>): Promise<RiskMitigation> {
    const { data } = await this.api.post<RiskMitigation>('/risk-management/mitigations', mitigationData);
    return data;
  }

  async updateMitigation(id: number, mitigationData: Partial<RiskMitigation>): Promise<RiskMitigation> {
    const { data } = await this.api.put<RiskMitigation>(`/risk-management/mitigations/${id}`, mitigationData);
    return data;
  }

  async deleteMitigation(id: number): Promise<void> {
    await this.api.delete(`/risk-management/mitigations/${id}`);
  }

  // ==================== COMPLIANCE ====================
  async getComplianceChecks(): Promise<ComplianceCheck[]> {
    const { data } = await this.api.get<ComplianceCheck[]>('/compliance/checks');
    return data;
  }

  async getComplianceCheck(id: number): Promise<ComplianceCheck> {
    const { data } = await this.api.get<ComplianceCheck>(`/compliance/checks/${id}`);
    return data;
  }

  async createComplianceCheck(checkData: Partial<ComplianceCheck>): Promise<ComplianceCheck> {
    const { data } = await this.api.post<ComplianceCheck>('/compliance/checks', checkData);
    return data;
  }

  async updateComplianceCheck(id: number, checkData: Partial<ComplianceCheck>): Promise<ComplianceCheck> {
    const { data } = await this.api.put<ComplianceCheck>(`/compliance/checks/${id}`, checkData);
    return data;
  }

  async deleteComplianceCheck(id: number): Promise<void> {
    await this.api.delete(`/compliance/checks/${id}`);
  }

  async getComplianceStats(): Promise<ComplianceStats> {
    const { data } = await this.api.get<ComplianceStats>('/compliance/checks/stats');
    return data;
  }

  async getComplianceReport(): Promise<ComplianceReport> {
    const { data } = await this.api.get<ComplianceReport>('/compliance/report');
    return data;
  }

  async getComplianceByPolicy(policyId: number): Promise<ComplianceCheck[]> {
    const { data } = await this.api.get<ComplianceCheck[]>(`/compliance/policy/${policyId}`);
    return data;
  }
}

export const api = new ApiService();
