import gql from "graphql-tag";

// StageFlow Mutations (standard /graphql endpoint)
export const CREATE_STAGE_FLOW = gql`
  mutation CreateStageFlow($flow: StageFlowInput!) @api(name: employee) {
    createStageFlow(flow: $flow) {
      uid
      name
      description
      version
      isActive
      isDefault
      createdAt
    }
  }
`;

export const UPDATE_STAGE_FLOW = gql`
  mutation UpdateStageFlow($stageFlowId: ID!, $flow: StageFlowInput!) @api(name: employee) {
    updateStageFlow(stageFlowId: $stageFlowId, flow: $flow) {
      uid
      name
      description
      version
      isActive
      isDefault
      updatedAt
    }
  }
`;

export const DELETE_STAGE_FLOW = gql`
  mutation DeleteStageFlow($stageFlowId: ID!) @api(name: employee) {
    deleteStageFlow(stageFlowId: $stageFlowId)
  }
`;

// Stage Template Mutations
export const ADD_STAGE_TO_FLOW = gql`
  mutation AddStageToFlow($stageFlowId: ID!, $afterStageId: ID!, $stage: ApprovalStageTemplateInput!)
  @api(name: employee) {
    addStageToFlow(stageFlowId: $stageFlowId, afterStageId: $afterStageId, stage: $stage) {
      uid
      name
      level
      description
      requiredApprovals
      requiresAllApprovals
      evaluationCriteria
      isTemplate
      templateId
    }
  }
`;

export const REMOVE_STAGE_FROM_FLOW = gql`
  mutation RemoveStageFromFlow($stageFlowId: ID!, $stageId: ID!) @api(name: employee) {
    removeStageFromFlow(stageFlowId: $stageFlowId, stageId: $stageId)
  }
`;

export const UPDATE_STAGE_TEMPLATE = gql`
  mutation UpdateStageTemplate($stageId: ID!, $stage: ApprovalStageTemplateInput!) @api(name: employee) {
    updateStageTemplate(stageId: $stageId, stage: $stage) {
      uid
      name
      description
      requiredApprovals
      requiresAllApprovals
      evaluationCriteria
    }
  }
`;

// Application with StageFlow
export const CREATE_APPLICATION_WITH_STAGE_FLOW = gql`
  mutation CreateApplicationWithStageFlow($applicationId: ID!, $stageFlowId: ID!) @api(name: employee) {
    createApplicationWithStageFlow(applicationId: $applicationId, stageFlowId: $stageFlowId) {
      uid
      status
      stageFlow {
        uid
        name
        version
      }
    }
  }
`;

// Reviewer Management Mutations
export const ASSIGN_REVIEWERS_TO_STAGE = gql`
  mutation AssignReviewersToStage($stageId: ID!, $reviewers: [VirtualUserInput!]!) @api(name: employee) {
    assignReviewersToStage(stageId: $stageId, reviewers: $reviewers) {
      uid
      name
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
      }
    }
  }
`;

export const REMOVE_REVIEWER_FROM_STAGE = gql`
  mutation RemoveReviewerFromStage($stageId: ID!, $reviewerId: ID!) @api(name: employee) {
    removeReviewerFromStage(stageId: $stageId, reviewerId: $reviewerId) {
      uid
      name
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
      }
    }
  }
`;

export const UPDATE_STAGE_REVIEWERS = gql`
  mutation UpdateStageReviewers($stageId: ID!, $reviewers: [VirtualUserInput!]!) @api(name: employee) {
    updateStageReviewers(stageId: $stageId, reviewers: $reviewers) {
      uid
      name
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
      }
    }
  }
`;

// Stage Approval Mutation
export const APPROVE_STAGE = gql`
  mutation ApproveStage($stageId: ID!, $reviewerId: ID!, $decision: Decision!, $comments: String, $score: Int)
  @api(name: employee) {
    approveStage(stageId: $stageId, reviewerId: $reviewerId, decision: $decision, comments: $comments, score: $score) {
      uid
      name
      status
      receivedApprovals
      requiredApprovals
      comments
      score
    }
  }
`;
