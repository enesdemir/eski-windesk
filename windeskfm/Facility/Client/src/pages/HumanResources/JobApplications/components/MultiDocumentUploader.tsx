import React, { useMemo, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import { useTranslation } from "react-i18next";
import { useJobApplicationDocumentsQuery } from "@/graphql/queries/employee/jobApplication.queries.general.hooks";
import { DocumentType } from "@/graphql/types/employee.generalTypes.d";
import { useAppSelector } from "@/app/hook";
import config from "@/config";

interface MultiDocumentUploaderProps {
  label: string;
  documentType: DocumentType;
  applicantUid?: string;
  applicationUid?: string;
  onQueue?: (docType: DocumentType, files: File[] | null) => void;
  onSavedStateChange?: (docType: DocumentType, exists: boolean) => void;
  queuedFiles?: File[];
  refreshKey?: number;
}

const MultiDocumentUploader: React.FC<MultiDocumentUploaderProps> = ({
  label,
  documentType,
  applicantUid,
  applicationUid,
  onQueue,
  onSavedStateChange,
  queuedFiles = [],
  refreshKey,
}) => {
  const { t } = useTranslation(["common"]);
  const toastRef = useRef<Toast>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const authToken = useAppSelector((state) => state.auth.auth.token);

  const { data, loading, error, refetch } = useJobApplicationDocumentsQuery({
    variables: {
      where: {
        uid: applicationUid,
      },
      documentsWhere2: {
        isDeleted: false,
        uid_NOT: null,
      },
    },
    skip: !applicantUid && !applicationUid,
    fetchPolicy: "cache-and-network",
  });

  const existingDocs = useMemo(() => {
    const docs = data?.applications?.[0]?.documents ?? [];
    const prefix = `${String(documentType).toLowerCase()}__`;
    return docs.filter((d: any) => typeof d?.name === "string" && d.name.toLowerCase().startsWith(prefix));
  }, [data, documentType]);

  // Inform parent whether saved docs exist
  React.useEffect(() => {
    onSavedStateChange?.(documentType, existingDocs.length > 0);
  }, [existingDocs]);

  // Refetch when parent signals upload completed
  React.useEffect(() => {
    if (refreshKey !== undefined) refetch();
  }, [refreshKey]);

  const handleSelectFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const filesArray = Array.from(newFiles);
    const combined = [...selectedFiles, ...filesArray];
    setSelectedFiles(combined);
    onQueue?.(documentType, combined.length > 0 ? combined : null);
  };

  const handleRemoveQueuedFile = (index: number) => {
    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);
    onQueue?.(documentType, updated.length > 0 ? updated : null);
  };

  const handleClearAll = () => {
    setSelectedFiles([]);
    onQueue?.(documentType, null);
  };

  const handleDeleteExisting = async (docUid: string, docLabels: string[]) => {
    if (!applicationUid || !authToken) {
      toastRef.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Missing required information"),
      });
      return;
    }

    setDeletingUid(docUid);

    try {
      const API_BASE = config.VITE_API_EMPLOYEE;
      const deleteUrl = `${API_BASE}fileUpload/deleteFiles/byIdArray`;

      const deleteBody = {
        idLabel: [
          {
            uid: docUid,
            labels: docLabels.length > 0 ? docLabels : ["Document"],
          },
        ],
        mainNode: [
          {
            uid: applicationUid,
            labels: ["Application"],
          },
        ],
      };

      const response = await fetch(deleteUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(deleteBody),
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      await refetch();

      toastRef.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Deleted Successfully"),
      });
    } catch (e) {
      console.error("Document delete error:", e);
      toastRef.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to delete document"),
      });
    } finally {
      setDeletingUid(null);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Combine queued files from props with local selected files
  const displayQueuedFiles = queuedFiles.length > 0 ? queuedFiles : selectedFiles;

  return (
    <div className="mb-3">
      <Toast ref={toastRef} />

      <div className="flex align-items-center justify-content-between mb-2">
        <span className="font-semibold">{label}</span>
        <div className="flex gap-2">
          <Button
            type="button"
            label={t("Add Files")}
            icon="pi pi-plus"
            className="p-button-sm"
            onClick={() => fileInputRef.current?.click()}
          />
          {displayQueuedFiles.length > 0 && (
            <Button
              type="button"
              label={t("Clear All")}
              icon="pi pi-times"
              className="p-button-sm p-button-text p-button-danger"
              onClick={handleClearAll}
            />
          )}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={(e) => handleSelectFiles(e.target.files)}
          />
        </div>
      </div>

      {/* Existing documents */}
      {existingDocs.length > 0 && (
        <div className="mb-2">
          <div className="text-600 text-sm mb-1">{t("Existing Documents")}:</div>
          {existingDocs.map((doc: any) => (
            <Card key={doc.uid} className="mb-2 p-2">
              <div className="flex align-items-center justify-content-between">
                <span className="text-sm">{doc.name}</span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    icon="pi pi-eye"
                    className="p-button-text p-button-sm"
                    onClick={() => window.open(doc.url, "_blank")}
                    tooltip={t("View")}
                    disabled={deletingUid === doc.uid}
                  />
                  <Button
                    type="button"
                    icon={deletingUid === doc.uid ? "pi pi-spin pi-spinner" : "pi pi-trash"}
                    className="p-button-text p-button-danger p-button-sm"
                    onClick={() => handleDeleteExisting(doc.uid, doc.labels || [])}
                    tooltip={t("Delete")}
                    disabled={deletingUid === doc.uid}
                    loading={deletingUid === doc.uid}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Queued files */}
      {displayQueuedFiles.length > 0 && (
        <div>
          <div className="text-600 text-sm mb-1">{t("Queued Files")}:</div>
          {displayQueuedFiles.map((file, index) => (
            <Card key={index} className="mb-2 p-2 bg-blue-50">
              <div className="flex align-items-center justify-content-between">
                <span className="text-sm">{file.name}</span>
                <Button
                  type="button"
                  icon="pi pi-times"
                  className="p-button-text p-button-sm p-button-danger"
                  onClick={() => handleRemoveQueuedFile(index)}
                  tooltip={t("Remove")}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {existingDocs.length === 0 && displayQueuedFiles.length === 0 && (
        <div className="text-400 text-sm">{t("No documents")}</div>
      )}
    </div>
  );
};

export default MultiDocumentUploader;
