
export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  USER = 'user',
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    name: string;
    role: UserRole;
  };
}

export enum PolicyStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
}

export enum PolicyCategory {
  ACCESS_CONTROL = 'access_control',
  DATA_PROTECTION = 'data_protection',
  INCIDENT_RESPONSE = 'incident_response',
  BUSINESS_CONTINUITY = 'business_continuity',
  SECURITY_AWARENESS = 'security_awareness',
  NETWORK_SECURITY = 'network_security',
}

export interface Policy {
  id: number;
  title: string;
  description: string;
  category: PolicyCategory;
  status: PolicyStatus;
  version?: string;
  effectiveDate?: string;
  reviewDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
}

export enum RiskCategory {
  OPERATIONAL = 'operational',
  TECHNICAL = 'technical',
  COMPLIANCE = 'compliance',
  STRATEGIC = 'strategic',
  FINANCIAL = 'financial',
  REPUTATIONAL = 'reputational',
}

export enum RiskStatus {
  IDENTIFIED = 'identified',
  ASSESSED = 'assessed',
  MITIGATING = 'mitigating',
  ACCEPTED = 'accepted',
  CLOSED = 'closed',
}

export interface Risk {
  id: number;
  title: string;
  description: string;
  category: RiskCategory;
  likelihood: number;
  impact: number;
  riskScore: number;
  status: RiskStatus;
  owner?: string;
  identifiedDate?: string;
  reviewDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  mitigations?: RiskMitigation[];
}

export enum MitigationType {
  AVOID = 'avoid',
  TRANSFER = 'transfer',
  MITIGATE = 'mitigate',
  ACCEPT = 'accept',
}

export enum MitigationStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface RiskMitigation {
  id: number;
  title: string;
  description: string;
  type: MitigationType;
  status: MitigationStatus;
  responsible?: string;
  dueDate?: string;
  completedDate?: string;
  estimatedCost?: number;
  riskId: number;
  createdAt: string;
  updatedAt: string;
}

export enum ComplianceStatus {
  COMPLIANT = 'compliant',
  NON_COMPLIANT = 'non_compliant',
  PARTIALLY_COMPLIANT = 'partially_compliant',
  NOT_ASSESSED = 'not_assessed',
}

export interface ComplianceCheck {
  id: number;
  title: string;
  description?: string;
  status: ComplianceStatus;
  complianceScore: number;
  findings?: string;
  recommendations?: string;
  assessmentDate?: string;
  nextReviewDate?: string;
  evidence?: string;
  policyId?: number;
  policy?: Policy;
  performedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface GovernanceStats {
  total: number;
  active: number;
  draft: number;
  archived: number;
}

export interface RiskStats {
  total: number;
  byStatus: {
    identified: number;
    assessed: number;
    mitigating: number;
    accepted: number;
    closed: number;
  };
  byRiskLevel: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  averageRiskScore: number;
}

export interface RiskMatrix {
  matrix: number[][];
  labels: {
    likelihood: string[];
    impact: string[];
  };
  riskLevels: {
    low: number[];
    medium: number[];
    high: number[];
    critical: number[];
  };
}

export interface ComplianceStats {
  total: number;
  compliant: number;
  nonCompliant: number;
  partial: number;
  notAssessed: number;
}

export interface ComplianceReport {
  summary: {
    totalChecks: number;
    byStatus: {
      compliant: number;
      nonCompliant: number;
      partiallyCompliant: number;
      notAssessed: number;
    };
    averageScore: number;
    complianceRate: number;
  };
  policyCompliance: {
    policy: string;
    totalChecks: number;
    compliantChecks: number;
    averageScore: number;
    complianceRate: number;
  }[];
  generatedAt: string;
}
