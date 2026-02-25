// Work Experience Types
export interface MainExperience {
  lastWorkplaceName: string;
  jobTitle: string;
  startDate: string;
  endDate?: string;
  leavingReason?: string;
}

export interface AdditionalExperience {
  workplaceName: string;
  jobTitle: string;
  startDate: string;
  endDate?: string;
  leavingReason?: string;
}

export interface WorkExperience {
  hasWorkedBefore: string;
  isCurrentlyWorking?: string;
  mainExperience?: MainExperience;
  additionalExperiences?: AdditionalExperience[];
}

// Additional Education Type
export interface AdditionalEducation {
  educationLevel?: string;
  schoolName?: string;
  graduationPlace?: string;
  graduationYear?: string;
}

export interface JobApplicationFormData {
  // Personal Information
  firstName: string;
  lastName: string;
  nationality: string;
  tcNumber: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  maritalStatus: string;
  numberOfChildren: number;
  profession: string;

  // Contact Information
  email: string;
  phone: string;
  residenceAddress: string;

  // Additional Information
  hasPhysicalDisability: boolean;
  retirementStatus: string;
  hasCriminalRecord: boolean;
  militaryStatus: string;
  militaryExemptionReason?: string;
  iskurRegistrationNumber?: string;

  // Education Information
  educationLevel: string;
  graduationYear?: string;
  graduationPlace?: string;
  schoolNameAndDepartment?: string;
  additionalEducations?: AdditionalEducation[];

  // Work Preferences
  preferredWorkLocation?: string;
  currentlyWorking: boolean;

  // Work Experience
  workExperience?: WorkExperience;

  // Skills & Languages
  computerSkillLevel?: string;
  languages: Array<{ language: string; level: string }>;
  skills: string[];
  certifications: string[];

  // References
  references: Array<{
    name: string;
    profession: string;
    phone: string;
  }>;

  // Position Information
  targetPosition?: string;
  targetPositionType?: string;
  targetDepartment?: string;
  targetSalaryRange?: string;
  targetWorkLocation?: string | { name?: string; key?: string; id?: string };
  otherPositionDescription?: string;

  // Legal Declaration
  hasAcceptedDeclaration: boolean;

  // CV Type
  cvType?: string;

  // Profile Photo
  profilePhotoUrl?: string;
}

export interface JobApplicationRawData {
  uid: string;
  applicationNumber: string;
  status: string;
  priority: string;
  createdAt?: any;
  submittedAt?: string | null;
  applicant: {
    uid: string;
    firstName: string;
    lastName: string;
    nationality: string;
    email: string;
    phone: string;
    tcNumber: string;
    birthDate: string;
    birthPlace?: string;
    gender: string;
    maritalStatus: string;
    isDeleted: boolean;
    numberOfChildren?: number;
    profession?: string;
    residenceAddress?: string;
    militaryStatus?: string;
    militaryExemptionReason?: string;
    educationLevel?: string;
    graduationYear?: string;
    graduationPlace?: string;
    schoolNameAndDepartment?: string;
    additionalEducations?: AdditionalEducation[] | string;
    retirementStatus?: string;
    hasPhysicalDisability?: boolean;
    hasCriminalRecord?: boolean;
    currentlyWorking?: boolean;
    workExperience?: WorkExperience | string;
    iskurRegistrationNumber?: string;
    computerSkillLevel?: string;
    preferredWorkLocation?: string;
    languages?: Array<{ language: string; level: string }> | string[];
    skills?: string[];
    certifications?: string[];
    references?: Array<{ name: string; profession: string; phone: string }> | string[];
    hasAcceptedDeclaration?: boolean;
    cvType?: string;
  };
  targetPosition?: string;
  targetPositionType?: string;
  targetDepartment?: string;
  targetSalaryRange?: string;
  targetWorkLocation?: string;
  otherPositionDescription?: string;
}

export interface JobApplicationTableData {
  // GraphQL return fields
  __typename?: "Application";
  uid: string;
  applicationNumber: string;
  status: string;
  priority: string;
  createdAt?: any;
  submittedAt?: string | null;
  targetPosition?: string | null;
  targetPositionType?: string | null;
  targetDepartment?: string | null;
  targetWorkLocation?: string | null;
  otherPositionDescription?: string | null;
  applicant: {
    uid: string;
    firstName: string;
    lastName: string;
    nationality: string;
    email: string;
    phone: string;
    tcNumber: string;
    birthDate: string;
    birthPlace?: string;
    gender: string;
    maritalStatus: string;
    isDeleted: boolean;
    numberOfChildren?: number;
    profession?: string;
    residenceAddress?: string;
    militaryStatus?: string;
    militaryExemptionReason?: string;
    educationLevel?: string;
    graduationYear?: string;
    graduationPlace?: string;
    schoolNameAndDepartment?: string;
    additionalEducations?: AdditionalEducation[] | string;
    retirementStatus?: string;
    hasPhysicalDisability?: boolean;
    hasCriminalRecord?: boolean;
    currentlyWorking?: boolean;
    workExperience?: WorkExperience | string;
    iskurRegistrationNumber?: string;
    computerSkillLevel?: string;
    preferredWorkLocation?: string;
    languages?: Array<{ language: string; level: string }> | string[];
    skills?: string[];
    certifications?: string[];
    references?: Array<{ name: string; profession: string; phone: string }> | string[];
    hasAcceptedDeclaration?: boolean;
    cvType?: string;
  };
  documents: Array<{
    uid: string;
    name: string;
    fileSize?: number | null;
    url: string;
    documentType?: string | null;
    tag?: (string | null)[] | string | null;
  }>;

  // Additional computed fields for table display
  applicantName: string;
  ageAtApplication?: number;
  daysSinceSubmission?: number;
}
