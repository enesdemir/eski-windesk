export const JobApplicationModuleSchema = `#graphql

# ======================================
# Relationship Properties (Type Definitions for Neo4j v5+)
# ======================================

type ParentOfProperties @relationshipProperties {
  isDeleted: Boolean
}

type SubmittedApplicationProperties @relationshipProperties {
  submittedAt: LocalDateTime
  isDeleted: Boolean
}

type HasStageProperties @relationshipProperties {
  level: Int!
  createdAt: LocalDateTime!
  isDeleted: Boolean
}

type NextStageProperties @relationshipProperties {
  isDeleted: Boolean
}

type AssignedToReviewProperties @relationshipProperties {
  assignedAt: LocalDateTime!
  isDeleted: Boolean
}

type ReviewedProperties @relationshipProperties {
  decision: String!
  reviewedAt: LocalDateTime!
  comments: String
  score: Int
  isDeleted: Boolean
}

type UploadedDocumentProperties @relationshipProperties {
  uploadedAt: LocalDateTime!
  isDeleted: Boolean
}

# type BecameEmployeeProperties @relationshipProperties {
#   employmentDate: LocalDateTime!
#   isDeleted: Boolean
# }

# type HasUserAccountProperties @relationshipProperties {
#   createdAt: LocalDateTime!
#   isDeleted: Boolean
# }

# ======================================
# Enums
# ======================================

enum ApplicationStatus {
  DRAFT
  SUBMITTED
  UNDER_REVIEW
  INTERVIEW_SCHEDULED
  APPROVED
  REJECTED
  AWAITING_EMPLOYMENT
  WITHDRAWN
}


enum StageStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  SKIPPED
}

enum Decision {
  APPROVED
  REJECTED
  CONDITIONAL
}

enum Priority {
  LOW
  NORMAL
  HIGH
  URGENT
}

enum DocumentType {
  CV
  COVER_LETTER
  DIPLOMA
  CERTIFICATE
  ID_COPY
  PHOTO
  REFERENCE
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
}

enum ReviewerRole {
  HR_MANAGER
  HR_SPECIALIST
  OPERATIONS_MANAGER
  TECH_LEAD
  GENERAL_MANAGER
}

# enum EmployeeStatus {
#   ACTIVE
#   INACTIVE
#   ON_LEAVE
#   TERMINATED
# }

# enum UserRole {
#   ADMIN
#   HR_MANAGER
#   HR_SPECIALIST
#   EMPLOYEE
#   MANAGER
# }

enum PositionType {
  SITE_MANAGER
  ACCOUNTANT
  PUBLIC_RELATIONS
  TECHNICIAN
  BLOCK_SUPERVISOR
  OTHER
}

enum EducationLevel {
  PRIMARY_SCHOOL
  MIDDLE_SCHOOL
  HIGH_SCHOOL
  UNIVERSITY
  MASTERS
  PHD
}

enum ComputerSkillLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum MilitaryStatus {
  COMPLETED
  EXEMPT
  DEFERRED
  NOT_APPLICABLE
}

enum RetirementStatus {
  NONE
  RETIRED
  PARTIAL_RETIREMENT
}

# ======================================
# Node Types
# ======================================

type Applicant @node(labels: ["Applicant"]) {
  uid: ID! @id @unique
  
  # Personal Information
  firstName: String!
  lastName: String!
  nationality: String
  tcNumber: String! @unique
  birthPlace: String!
  birthDate: String!
  gender: String!
  maritalStatus: String!
  numberOfChildren: Int! @default(value: 0)
  profession: String!
  
  # Contact Information
  email: String! @unique
  phone: String!
  residenceAddress: String!
  
  # Additional Information
  hasPhysicalDisability: Boolean @default(value: false)
  retirementStatus: RetirementStatus @default(value: NONE)
  hasCriminalRecord: Boolean @default(value: false)
  militaryStatus: MilitaryStatus
  militaryExemptionReason: String
  iskurRegistrationNumber: String
  
  # Education Information
  educationLevel: EducationLevel
  graduationYear: String
  graduationPlace: String
  schoolNameAndDepartment: String
  additionalEducations: JSON # Array of additional education objects (max 3)
  
  # Work Preferences
  preferredWorkLocation: String! # İl bilgisi
  currentlyWorking: Boolean @default(value: false)
  
  # Work Experience
  workExperience: JSON # Complex work experience object
  
  # Skills & Languages
  computerSkillLevel: ComputerSkillLevel
  languages: [JSON!]! # Array of objects: [{ language, level }]
  skills: [String!]!
  certifications: [String!]!
  
  # References
  references: [JSON!]! # Array of reference objects
  
  # Legal Declaration
  hasAcceptedDeclaration: Boolean! @default(value: false)
  
  # CV Type
  cvType: String # normal, yedek, havuz
  
  # Profile Photo
  profilePhotoUrl: String
  
  # Timestamps
  createdAt: LocalDateTime!
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  
  # Relationships
  applications: [Application!]! @relationship(type: "SUBMITTED_APPLICATION", direction: OUT, properties: "SubmittedApplicationProperties")
  documents: [Document!]! @relationship(type: "UPLOADED_DOCUMENT", direction: OUT, properties: "UploadedDocumentProperties")
  # employee: JobApplicationEmployee @relationship(type: "BECAME_EMPLOYEE", direction: OUT, properties: "BecameEmployeeProperties")
}

type Application @node(labels: ["Application"]) {
  uid: ID! @id @unique
  
  # Application Details
  applicationNumber: String! @unique
  status: ApplicationStatus! @default(value: DRAFT)
  currentStage: Int @default(value: 0)
  totalStages: Int @default(value: 1)
  priority: Priority @default(value: NORMAL)
  
  # Position Information (Snapshot fields - immutable after submission)
  targetPosition: String!
  targetPositionType: PositionType
  otherPositionDescription: String # Required when targetPositionType is OTHER
  targetDepartment: String
  targetSalaryRange: String
  targetWorkLocation: JSON! # Site bilgisi: { uid, name, referenceId }
  jobRequirements: [String]
  
  # Interview Information
  interviewScheduled: Boolean @default(value: false)
  interviewDate: String
  interviewType: String
  
  # Workflow Integration
  n8nWorkflowId: String
  n8nExecutionId: String
  webhookUrl: String
  
  # Timestamps
  submittedAt: LocalDateTime
  lastActivityAt: LocalDateTime
  expectedCompletionDate: LocalDateTime
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  canDisplay: Boolean @default(value: true)
  
  # Relationships
  applicant: Applicant! @relationship(type: "SUBMITTED_APPLICATION", direction: IN, properties: "SubmittedApplicationProperties")
  stageFlow: StageFlow @relationship(type: "USES_FLOW", direction: OUT, properties: "UsesFlowProperties")
  stages: [ApprovalStage!]! @relationship(type: "HAS_STAGE", direction: OUT, properties: "HasStageProperties")
  documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
}

type StageFlow @node(labels: ["StageFlow"]) {
  uid: ID! @id @unique
  
  # StageFlow bilgileri
  name: String!
  description: String
  version: String! @default(value: "1.0")
  isActive: Boolean! @default(value: true)
  isDefault: Boolean! @default(value: false)
  
  # Timestamps
  createdAt: LocalDateTime!
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  canDelete: Boolean! @default(value: true)
  canDisplay: Boolean! @default(value: true)
  
  # Relationships
  stages: [ApprovalStage!]! @relationship(type: "HAS_STAGE", direction: OUT, properties: "HasStageProperties")
  applications: [Application!]! @relationship(type: "USES_FLOW", direction: IN, properties: "UsesFlowProperties")
}

type UsesFlowProperties @relationshipProperties {
  assignedAt: LocalDateTime!
  isDeleted: Boolean! @default(value: false)
}

type ApprovalStage @node(labels: ["ApprovalStage"]) {
  uid: ID! @id @unique
  
  # Stage Information
  level: Int!
  name: String!
  description: String
  status: StageStatus! @default(value: PENDING)
  
  # Template/Instance distinction
  isTemplate: Boolean! @default(value: false)
  templateId: String  # Reference to template stage if this is an instance
  
  # Approval Requirements
  requiredApprovals: Int! @default(value: 1)
  receivedApprovals: Int! @default(value: 0)
  requiresAllApprovals: Boolean! @default(value: true)
  
  # Evaluation
  evaluationCriteria: [String!]!
  comments: String
  internalNotes: String
  score: Int
  
  # Timestamps
  createdAt: LocalDateTime!
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  canDelete: Boolean! @default(value: true)
  canDisplay: Boolean! @default(value: true)
  
  # Relationships
  application: Application @relationship(type: "HAS_STAGE", direction: IN, properties: "HasStageProperties")
  stageFlow: StageFlow @relationship(type: "HAS_STAGE", direction: IN, properties: "HasStageProperties")
  assignedReviewers: [VirtualUser!]! @relationship(type: "ASSIGNED_TO_REVIEW", direction: IN, properties: "AssignedToReviewProperties")
  nextStage: ApprovalStage @relationship(type: "NEXT_STAGE", direction: OUT, properties: "NextStageProperties")
}

type VirtualUser @node(labels: ["VirtualUser"]) {
  uid: ID! @id @unique
  referenceId: String! @unique
  
  # User bilgileri (snapshot)
  firstName: String!
  lastName: String!
  email: String!
  role: ReviewerRole!
  department: String!

  
  # Timestamps
  createdAt: LocalDateTime!
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  canDelete: Boolean! @default(value: true)
  canDisplay: Boolean! @default(value: true)
  
  # Relationships
  assignedStages: [ApprovalStage!]! @relationship(type: "ASSIGNED_TO_REVIEW", direction: OUT, properties: "AssignedToReviewProperties")
  reviewedStages: [ApprovalStage!]! @relationship(type: "REVIEWED", direction: OUT, properties: "ReviewedProperties")
}

type Document @node(labels: ["Document"]) {
  uid: ID! @id @unique
  
  # File Information
  name: String!
  originalName: String
  documentType: DocumentType
  fileSize: Int
  url: String!
  description: String
  tag: [String]
  
  # Timestamps
  uploadedAt: LocalDateTime
  createdAt: LocalDateTime!
  updatedAt: LocalDateTime
  isDeleted: Boolean! @default(value: false)
  
  # Relationships
  applicant: Applicant! @relationship(type: "UPLOADED_DOCUMENT", direction: IN, properties: "UploadedDocumentProperties")
  application: Application @relationship(type: "ATTACHEDDOCUMENTS", direction: IN, properties: "ParentOfProperties")
}

# type JobApplicationEmployee @node(labels: ["Employee", "Virtual"]) {
#   uid: ID! @id @unique
#   
#   # Employee Information
#   employeeNumber: String! @unique
#   firstName: String!
#   lastName: String!
#   tcNumber: String!
#   email: String!
#   position: String!
#   department: String!
#   salary: Float
#   startDate: String!
#   status: EmployeeStatus! @default(value: ACTIVE)
#   
#   # Timestamps
#   createdAt: LocalDateTime!
#   updatedAt: LocalDateTime
#   isDeleted: Boolean! @default(value: false)
#   canDelete: Boolean! @default(value: true)
#   canDisplay: Boolean! @default(value: true)
#   
#   # Relationships
#   applicant: Applicant! @relationship(type: "BECAME_EMPLOYEE", direction: IN, properties: "BecameEmployeeProperties")
#   userAccount: JobApplicationUserAccount @relationship(type: "HAS_USER_ACCOUNT", direction: OUT, properties: "HasUserAccountProperties")
# }

# type JobApplicationUserAccount @node(labels: ["UserAccount", "Virtual"]) {
#   uid: ID! @id @unique
#   
#   # Account Information
#   username: String! @unique
#   email: String!
#   role: UserRole! @default(value: EMPLOYEE)
#   isActive: Boolean! @default(value: true)
#   isVerified: Boolean! @default(value: false)
#   permissions: [String!]!
#   lastLogin: String
#   
#   # Timestamps
#   createdAt: LocalDateTime!
#   updatedAt: LocalDateTime
#   isDeleted: Boolean! @default(value: false)
#   canDelete: Boolean! @default(value: true)
#   canDisplay: Boolean! @default(value: true)
#   
#   # Relationships
#   employee: JobApplicationEmployee! @relationship(type: "HAS_USER_ACCOUNT", direction: IN, properties: "HasUserAccountProperties")
# }

scalar JSON
`;

export default JobApplicationModuleSchema;
