import gql from "graphql-tag";

export const GET__ALL_JOB_APPLICATIONS = gql`
  query Applications($where: ApplicationWhere, $options: ApplicationOptions, $documentsWhere2: DocumentWhere)
  @api(name: generalEmployee) {
    applications(where: $where, options: $options) {
      uid
      applicationNumber
      status
      priority
      createdAt
      submittedAt
      targetPosition
      targetPositionType
      targetDepartment
      targetWorkLocation
      applicant {
        uid
        email
        firstName
        nationality
        tcNumber
        phone
        lastName
        gender
        birthDate
        maritalStatus
        isDeleted
        residenceAddress
        birthPlace
        militaryStatus
        educationLevel
        graduationYear
        schoolNameAndDepartment
        computerSkillLevel
        preferredWorkLocation
        retirementStatus
        hasCriminalRecord
        hasPhysicalDisability
        languages
        certifications
        skills
        numberOfChildren
        profession
        profilePhotoUrl
      }
      documents(where: $documentsWhere2) {
        name
        fileSize
        uid
        url
        documentType
        tag
      }
    }
  }
`;

export const GET_JOB_APPLICATION_DOCUMENTS = gql`
  query JobApplicationDocuments($where: ApplicationWhere, $documentsWhere2: DocumentWhere) @api(name: generalEmployee) {
    applications(where: $where) {
      documents(where: $documentsWhere2) {
        uid
        tag
        name
        labels
        key
        url
        description
        documentType
        isDeleted
      }
    }
  }
`;

export const GET_ASSIGNED_STAGE_REVIEWERS = gql`
  query GetAssignedStageReviewers(
    $where: ApprovalStageWhere!
    $assignedReviewersWhere2: VirtualUserWhere
    $assignedReviewersConnectionWhere2: ApprovalStageAssignedReviewersConnectionWhere
  ) @api(name: generalEmployee) {
    approvalStages(where: $where) {
      uid
      assignedReviewers(where: $assignedReviewersWhere2) {
        uid
        referenceId
        firstName
        lastName
        email
        role
        department
        isDeleted
      }
      assignedReviewersConnection(where: $assignedReviewersConnectionWhere2) {
        edges {
          properties {
            isDeleted
          }
        }
      }
    }
  }
`;
