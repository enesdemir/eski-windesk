import env from "@env";

export enum DocumentTypes {
  RESOLUTION_BOOKS = "RESOLUTION_BOOKS",
  MANAGEMENT_PLANS = "MANAGEMENT_PLANS",
  MOBILE_APP_FINANCIAL_REPORTS = "MOBILE_APP_FINANCIAL_REPORTS",
  SITE_PLANS = "SITE_PLANS",
  AUDIT_RECORDS = "AUDIT_RECORDS",
}

export interface DocumentTabConfig {
  documentType: DocumentTypes;
  title: string;
  addButtonText: string;
  editButtonText: string;
  uploadEndpoint: string;
  queryHook?: () => any;
  createMutation?: any;
  updateMutation?: any;
  deleteMutation?: any;
  dataMapper?: (data: any) => any;
  additionalFields?: DocumentFormField[];
  acceptedFileTypes?: string;
  maxFileSize?: number;
  description?: string;
}

export interface DocumentFormField {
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

export const DOCUMENT_TAB_CONFIGS: Record<DocumentTypes, DocumentTabConfig> = {
  [DocumentTypes.RESOLUTION_BOOKS]: {
    documentType: DocumentTypes.RESOLUTION_BOOKS,
    title: "Resolution Books",
    addButtonText: "Add Resolution Book",
    editButtonText: "Edit Resolution Book",
    uploadEndpoint: `${env.VITE_API_SITE}document/createDocumentWithUpload`,
    description: "Resolution book document",
    acceptedFileTypes: "/*",
    maxFileSize: 10000000, // 10MB
    additionalFields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter document name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        rows: 3,
        placeholder: "Enter document description",
      },
    ],
  },
  [DocumentTypes.MANAGEMENT_PLANS]: {
    documentType: DocumentTypes.MANAGEMENT_PLANS,
    title: "Management Plans",
    addButtonText: "Add Management Plan",
    editButtonText: "Edit Management Plan",
    uploadEndpoint: `${env.VITE_API_SITE}document/createDocumentWithUpload`,
    description: "Management plan document",
    acceptedFileTypes: "/*",
    maxFileSize: 10000000, // 10MB
    additionalFields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter management plan name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        rows: 3,
        placeholder: "Enter management plan description",
      },
    ],
  },
  [DocumentTypes.MOBILE_APP_FINANCIAL_REPORTS]: {
    documentType: DocumentTypes.MOBILE_APP_FINANCIAL_REPORTS,
    title: "Mobile App Financial Reports",
    addButtonText: "Add Financial Report",
    editButtonText: "Edit Financial Report",
    uploadEndpoint: `${env.VITE_API_SITE}document/createDocumentWithUpload`,
    description: "Mobile app financial report",
    acceptedFileTypes: "/*",
    maxFileSize: 10000000, // 10MB
    additionalFields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter report name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        rows: 3,
        placeholder: "Enter report description",
      },
    ],
  },
  [DocumentTypes.SITE_PLANS]: {
    documentType: DocumentTypes.SITE_PLANS,
    title: "Site Plans",
    addButtonText: "Add Site Plan",
    editButtonText: "Edit Site Plan",
    uploadEndpoint: `${env.VITE_API_SITE}document/createDocumentWithUpload`,
    description: "Site plan document",
    acceptedFileTypes: "/*",
    maxFileSize: 10000000, // 10MB
    additionalFields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter site plan name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        rows: 3,
        placeholder: "Enter site plan description",
      },
    ],
  },
  [DocumentTypes.AUDIT_RECORDS]: {
    documentType: DocumentTypes.AUDIT_RECORDS,
    title: "Audit Records",
    addButtonText: "Add Audit Record",
    editButtonText: "Edit Audit Record",
    uploadEndpoint: `${env.VITE_API_SITE}document/createDocumentWithUpload`,
    description: "Audit record document",
    acceptedFileTypes: "/*",
    maxFileSize: 10000000, // 10MB
    additionalFields: [
      {
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        maxLength: 100,
        placeholder: "Enter audit record name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        rows: 3,
        placeholder: "Enter audit record description",
      },
    ],
  },
};
