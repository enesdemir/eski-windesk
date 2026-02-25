import React from "react";
import { Panel } from "primereact/panel";
import { useTranslation } from "react-i18next";
import SingleDocumentUploader from "../SingleDocumentUploader";
import MultiDocumentUploader from "../MultiDocumentUploader";
import { DocumentType } from "@/graphql/types/employee.generalTypes.d";

interface DocumentsSectionProps {
  editingApplicationUid?: string;
  editingApplicantUid?: string;
  onQueue: (docType: string, file: File | File[] | null, existingUid?: string, existingLabels?: string[]) => void;
  onSavedStateChange: (docType: string, exists: boolean) => void;
  queuedDocs: Record<string, File | File[] | null>;
  refreshKey?: number;
}

const DocumentsSection: React.FC<DocumentsSectionProps> = ({
  editingApplicationUid,
  editingApplicantUid,
  onQueue,
  onSavedStateChange,
  queuedDocs,
  refreshKey,
}) => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="formgrid grid">
      <div className="field col-12">
        <div className="card mb-3">
          <h6 className="mb-3">{t("Required Documents")}</h6>
          <div className="grid">
            <div className="col-12 md:col-6">
              <Panel header={t("CV (Required)")} className="mb-3">
                <SingleDocumentUploader
                  label={t("CV (Required)")}
                  documentType={DocumentType.Cv as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={onQueue as any}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFileName={
                    queuedDocs[DocumentType.Cv as unknown as string] instanceof File
                      ? (queuedDocs[DocumentType.Cv as unknown as string] as File).name
                      : undefined
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
            <div className="col-12 md:col-6">
              <Panel header={t("Profile Photo (Required)")} className="mb-3">
                <SingleDocumentUploader
                  label={t("Profile Photo (Required)")}
                  documentType={DocumentType.Photo as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={onQueue as any}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFileName={
                    queuedDocs[DocumentType.Photo as unknown as string] instanceof File
                      ? (queuedDocs[DocumentType.Photo as unknown as string] as File).name
                      : undefined
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
          </div>
        </div>

        <div className="card mb-3">
          <h6 className="mb-3">{t("Optional Documents")}</h6>
          <div className="grid">
            <div className="col-12">
              <Panel header={t("Cover Letter")} className="mb-3">
                <MultiDocumentUploader
                  label={t("Cover Letter")}
                  documentType={DocumentType.CoverLetter as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={(docType, files) => onQueue(docType as string, files)}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFiles={
                    Array.isArray(queuedDocs[DocumentType.CoverLetter as unknown as string])
                      ? (queuedDocs[DocumentType.CoverLetter as unknown as string] as File[])
                      : []
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
            <div className="col-12">
              <Panel header={t("Diploma")} className="mb-3">
                <MultiDocumentUploader
                  label={t("Diploma")}
                  documentType={DocumentType.Diploma as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={(docType, files) => onQueue(docType as string, files)}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFiles={
                    Array.isArray(queuedDocs[DocumentType.Diploma as unknown as string])
                      ? (queuedDocs[DocumentType.Diploma as unknown as string] as File[])
                      : []
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
            <div className="col-12">
              <Panel header={t("Certificates")} className="mb-3">
                <MultiDocumentUploader
                  label={t("Certificates")}
                  documentType={DocumentType.Certificate as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={(docType, files) => onQueue(docType as string, files)}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFiles={
                    Array.isArray(queuedDocs[DocumentType.Certificate as unknown as string])
                      ? (queuedDocs[DocumentType.Certificate as unknown as string] as File[])
                      : []
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
            <div className="col-12">
              <Panel header={t("Reference Letters")} className="mb-3">
                <MultiDocumentUploader
                  label={t("Reference Letters")}
                  documentType={DocumentType.Reference as any}
                  applicantUid={editingApplicantUid}
                  applicationUid={editingApplicationUid}
                  onQueue={(docType, files) => onQueue(docType as string, files)}
                  onSavedStateChange={onSavedStateChange as any}
                  queuedFiles={
                    Array.isArray(queuedDocs[DocumentType.Reference as unknown as string])
                      ? (queuedDocs[DocumentType.Reference as unknown as string] as File[])
                      : []
                  }
                  refreshKey={refreshKey}
                />
              </Panel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentsSection;
