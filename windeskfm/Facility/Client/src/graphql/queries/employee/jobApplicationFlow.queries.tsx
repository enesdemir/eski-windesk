import gql from "graphql-tag";

// StageFlow Queries (standard /graphql endpoint)
export const GET_STAGE_FLOWS = gql`
  query GetStageFlows @api(name: employee) {
    getStageFlows {
      uid
      name
      description
      version
      isActive
      isDefault
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
    }
  }
`;

export const GET_STAGE_FLOW_DEFAULT = gql`
  query GetStageFlowDefault @api(name: employee) {
    getStageFlows {
      uid
    }
  }
`;

export const GET_STAGE_FLOW = gql`
  query GetStageFlow($stageFlowId: ID!) @api(name: employee) {
    getStageFlow(stageFlowId: $stageFlowId) {
      uid
      name
      description
      version
      isActive
      isDefault
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
    }
  }
`;

export const GET_DEFAULT_STAGE_FLOW = gql`
  query GetDefaultStageFlow @api(name: employee) {
    getDefaultStageFlow {
      uid
      name
      description
      version
      isActive
      isDefault
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
    }
  }
`;

// Stage Template Queries
export const GET_STAGE_FLOW_STAGES = gql`
  query GetStageFlowStages($stageFlowId: ID!) @api(name: employee) {
    getStageFlowStages(stageFlowId: $stageFlowId) {
      uid
      level
      name
      description
      status
      requiredApprovals
      receivedApprovals
      requiresAllApprovals
      evaluationCriteria
      isTemplate
      templateId
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
        isDeleted
        createdAt
        updatedAt
      }
    }
  }
`;

// Application Stage Queries
export const GET_APPLICATION_STAGES = gql`
  query GetApplicationStages($applicationId: ID!) @api(name: employee) {
    getApplicationStages(applicationId: $applicationId) {
      uid
      level
      name
      description
      status
      requiredApprovals
      receivedApprovals
      requiresAllApprovals
      evaluationCriteria
      isTemplate
      templateId
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
        isDeleted
        createdAt
        updatedAt
      }
    }
  }
`;

export const GET_MY_PENDING_STAGES = gql`
  query GetMyPendingStages($reviewerId: ID!) @api(name: employee) {
    getMyPendingStages(reviewerId: $reviewerId) {
      uid
      level
      name
      description
      status
      requiredApprovals
      receivedApprovals
      requiresAllApprovals
      evaluationCriteria
      isTemplate
      templateId
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
      application {
        uid
        applicationNumber
        status
        targetPosition
        targetDepartment
        applicant {
          uid
          firstName
          lastName
          email
        }
      }
      assignedReviewers {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
        isDeleted
        createdAt
        updatedAt
      }
    }
  }
`;

// Application Stage History (stages with reviews)
export const GET_APPLICATION_STAGE_HISTORY = gql`
  query GetApplicationStageHistory($applicationId: ID!) @api(name: employee) {
    getApplicationStageHistory(applicationId: $applicationId) {
      uid
      level
      name
      status
      requiredApprovals
      receivedApprovals
      requiresAllApprovals
      evaluationCriteria
      isTemplate
      templateId
      createdAt
      updatedAt
      isDeleted
      canDelete
      canDisplay
      application {
        applicant {
          birthDate
          birthPlace
          certifications
          computerSkillLevel
          email
          educationLevel
          firstName
          gender
          graduationYear
          hasAcceptedDeclaration
          hasCriminalRecord
          hasPhysicalDisability
          isDeleted
          iskurRegistrationNumber
          languages
          lastName
          maritalStatus
          militaryStatus
          numberOfChildren
          phone
          preferredWorkLocation
          profession
          profilePhotoUrl
          residenceAddress
          retirementStatus
          skills
          tcNumber
          uid
          schoolNameAndDepartment
        }
        applicationNumber
        stages {
          assignedReviewers {
            email
            firstName
            lastName
          }
          comments
          score
          status
          name
          level
        }
        documents {
          url
          tag
          name
        }
      }
      reviews {
        reviewer {
          uid
          referenceId
          lastName
          firstName
          email
        }
        comments
        stageUid
      }
    }
  }
`;
