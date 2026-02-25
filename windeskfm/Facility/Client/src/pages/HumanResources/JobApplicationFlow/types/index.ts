export interface StageFlow {
  uid: string;
  name: string;
  description?: string;
  version: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  canDelete: boolean;
  canDisplay: boolean;
}

export interface ApprovalStage {
  uid: string;
  level: number;
  name: string;
  description?: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";
  requiredApprovals: number;
  receivedApprovals: number;
  requiresAllApprovals: boolean;
  evaluationCriteria: string[];
  isTemplate: boolean;
  templateId?: string;
  assignedReviewers: VirtualUser[];
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  canDelete: boolean;
  canDisplay: boolean;
}

export interface VirtualUser {
  uid: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "HR_MANAGER" | "HR_SPECIALIST" | "OPERATIONS_MANAGER" | "TECH_LEAD" | "GENERAL_MANAGER";
  department: string;
  level: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface StageFlowInput {
  name: string;
  description?: string;
  version?: string;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface ApprovalStageTemplateInput {
  stageFlowId: string;
  name: string;
  description?: string;
  requiredApprovals: number;
  requiresAllApprovals?: boolean;
  expectedDuration?: string;
  deadline?: string;
  evaluationCriteria: string[];
  assignedReviewers: VirtualUserInput[];
}

export interface VirtualUserInput {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "HR_MANAGER" | "HR_SPECIALIST" | "OPERATIONS_MANAGER" | "TECH_LEAD" | "GENERAL_MANAGER";
  department: string;
  isDeleted: boolean;
}
