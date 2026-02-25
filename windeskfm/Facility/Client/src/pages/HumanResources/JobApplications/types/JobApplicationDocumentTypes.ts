import env from "@/config";

export enum JobApplicationDocumentTypes {
  CV = "CV",
  COVER_LETTER = "COVER_LETTER",
  DIPLOMA = "DIPLOMA",
  CERTIFICATE = "CERTIFICATE",
  ID_COPY = "ID_COPY",
  PHOTO = "PHOTO",
  REFERENCE = "REFERENCE",
}

export interface JobApplicationDocumentTabConfig {
  documentType: JobApplicationDocumentTypes;
  title: string;
  addButtonText: string;
  editButtonText: string;
  uploadEndpoint: string;
  additionalFields?: JobApplicationDocumentFormField[];
  acceptedFileTypes?: string;
  maxFileSize?: number;
  description?: string;
  required?: boolean;
}

export interface JobApplicationDocumentFormField {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "dropdown" | "number";
  required?: boolean;
  options?: { name: string; code: string }[];
  validation?: any;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}

// Document type configurations for job applications
export const JOB_APPLICATION_DOCUMENT_CONFIGS: Record<JobApplicationDocumentTypes, JobApplicationDocumentTabConfig> = {
  [JobApplicationDocumentTypes.CV]: {
    documentType: JobApplicationDocumentTypes.CV,
    title: "CV",
    addButtonText: "Add CV",
    editButtonText: "Edit CV",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Curriculum Vitae",
    acceptedFileTypes: ".pdf,.doc,.docx",
    maxFileSize: 10000000, // 10MB
    required: true,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter CV name",
      },
    ],
  },
  [JobApplicationDocumentTypes.COVER_LETTER]: {
    documentType: JobApplicationDocumentTypes.COVER_LETTER,
    title: "Cover Letter",
    addButtonText: "Add Cover Letter",
    editButtonText: "Edit Cover Letter",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Cover letter document",
    acceptedFileTypes: ".pdf,.doc,.docx",
    maxFileSize: 10000000, // 10MB
    required: false,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter cover letter name",
      },
    ],
  },
  [JobApplicationDocumentTypes.DIPLOMA]: {
    documentType: JobApplicationDocumentTypes.DIPLOMA,
    title: "Diploma",
    addButtonText: "Add Diploma",
    editButtonText: "Edit Diploma",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Education diploma",
    acceptedFileTypes: ".pdf,.jpg,.jpeg,.png",
    maxFileSize: 10000000, // 10MB
    required: false,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter diploma name",
      },
    ],
  },
  [JobApplicationDocumentTypes.CERTIFICATE]: {
    documentType: JobApplicationDocumentTypes.CERTIFICATE,
    title: "Certificate",
    addButtonText: "Add Certificate",
    editButtonText: "Edit Certificate",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Professional certificate",
    acceptedFileTypes: ".pdf,.jpg,.jpeg,.png",
    maxFileSize: 10000000, // 10MB
    required: false,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter certificate name",
      },
    ],
  },
  [JobApplicationDocumentTypes.ID_COPY]: {
    documentType: JobApplicationDocumentTypes.ID_COPY,
    title: "ID Copy",
    addButtonText: "Add ID Copy",
    editButtonText: "Edit ID Copy",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Identity document copy",
    acceptedFileTypes: ".pdf,.jpg,.jpeg,.png",
    maxFileSize: 10000000, // 10MB
    required: true,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter ID copy name",
      },
    ],
  },
  [JobApplicationDocumentTypes.PHOTO]: {
    documentType: JobApplicationDocumentTypes.PHOTO,
    title: "Profile Photo",
    addButtonText: "Add Photo",
    editButtonText: "Edit Photo",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Profile photo",
    acceptedFileTypes: ".jpg,.jpeg,.png",
    maxFileSize: 5000000, // 5MB
    required: true,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter photo name",
      },
    ],
  },
  [JobApplicationDocumentTypes.REFERENCE]: {
    documentType: JobApplicationDocumentTypes.REFERENCE,
    title: "Reference Letter",
    addButtonText: "Add Reference",
    editButtonText: "Edit Reference",
    uploadEndpoint: `${env.VITE_API_EMPLOYEE}job-application/upload-document`,
    description: "Reference letter",
    acceptedFileTypes: ".pdf,.doc,.docx",
    maxFileSize: 10000000, // 10MB
    required: false,
    additionalFields: [
      {
        name: "name",
        label: "Document Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter reference name",
      },
    ],
  },
};
