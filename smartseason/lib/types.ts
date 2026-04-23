// User types
export type UserRole = "admin" | "field_agent";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

// Field stage types
export type FieldStage = "Planted" | "Growing" | "Ready" | "Harvested";

// Field status types
export type FieldStatus = "Active" | "At Risk" | "Completed";

// Field types
export interface Field {
  id: string;
  name: string;
  cropType: string;
  plantingDate: Date;
  currentStage: FieldStage;
  status: FieldStatus;
  assignedAgentId: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Field update/observation types
export interface FieldUpdate {
  id: string;
  fieldId: string;
  agentId: string;
  newStage: FieldStage;
  notes: string;
  createdAt: Date;
}

// Dashboard summary types
export interface FieldSummary {
  totalFields: number;
  activeFields: number;
  atRiskFields: number;
  completedFields: number;
}

export interface DashboardData {
  summary: FieldSummary;
  fields: Field[];
  recentUpdates: FieldUpdate[];
}
