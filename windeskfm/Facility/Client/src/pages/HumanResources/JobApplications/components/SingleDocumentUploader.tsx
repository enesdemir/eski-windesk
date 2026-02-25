import React, { useMemo, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import { useTranslation } from "react-i18next";
import { useJobApplicationDocumentsQuery } from "@/graphql/queries/employee/jobApplication.queries.general.hooks";
import { DocumentType } from "@/graphql/types/employee.generalTypes.d";
import { useAppSelector } from "@/app/hook";
import config from "@/config";
// This component now works in queue mode; no immediate upload

interface SingleDocumentUploaderProps {
  label: string;
  documentType: DocumentType;
  applicantUid?: string;
  applicationUid?: string;
  onQueue?: (docType: DocumentType, file: File | null, existingUid?: string, existingLabels?: string[]) => void;
  onSavedStateChange?: (docType: DocumentType, exists: boolean) => void;
  queuedFileName?: string; // to persist queued filename across remounts
  refreshKey?: number;
}

const SingleDocumentUploader: React.FC<SingleDocumentUploaderProps> = ({
  label,
  documentType,
  applicantUid,
  applicationUid,
  onQueue,
  onSavedStateChange,
  queuedFileName,
  refreshKey,
}) => {
  const { t } = useTranslation(["common"]);
  const toastRef = useRef<Toast>(null);
  const [queuedFile, setQueuedFile] = useState<File | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const existing = useMemo(() => {
    const docs = data?.applications?.[0]?.documents ?? [];
    const prefix = `${String(documentType).toLowerCase()}__`;
    const tagged = docs.find((d: any) => typeof d?.name === "string" && d.name.toLowerCase().startsWith(prefix));
    return tagged || null; // do NOT fall back to arbitrary doc
  }, [data, documentType]);

  // Inform parent whether a saved doc exists
  React.useEffect(() => {
    onSavedStateChange?.(documentType, !!existing);
  }, [existing]);

  // Refetch when parent signals upload completed
  React.useEffect(() => {
    if (refreshKey !== undefined) refetch();
  }, [refreshKey]);

  //const [deleteDoc, { loading: deleting }] = useMutation(DELETE_JOB_APPLICATION_DOCUMENT);

  const handleSelectFile = (file: File | null) => {
    setQueuedFile(file);
    const labels = Array.isArray(existing?.labels) ? (existing?.labels.filter(Boolean) as string[]) : undefined;
    onQueue?.(documentType, file, existing?.uid, labels);
  };

  const handleDelete = async () => {
    if (!existing?.uid || !applicationUid || !authToken) {
      toastRef.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Missing required information"),
      });
      return;
    }

    setDeleting(true);

    try {
      const API_BASE = config.VITE_API_EMPLOYEE;
      const deleteUrl = `${API_BASE}fileUpload/deleteFiles/byIdArray`;

      const docLabels =
        Array.isArray(existing?.labels) && existing.labels.length > 0
          ? (existing.labels.filter(Boolean) as string[])
          : ["Document"];

      const deleteBody = {
        idLabel: [
          {
            uid: existing.uid,
            labels: docLabels,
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
      onSavedStateChange?.(documentType, false);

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
      setDeleting(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div>
      <Toast ref={toastRef} />
      {!existing ? (
        <div className="flex align-items-center justify-content-between">
          <span className="text-600">{label}</span>
          <div className="flex align-items-center gap-2">
            {(queuedFile || queuedFileName) && (
              <span className="text-600 mr-2">{queuedFile?.name || queuedFileName}</span>
            )}
            {(queuedFile || queuedFileName) && (
              <Button
                type="button"
                label={t("Clear")}
                className="p-button-text p-button-sm"
                onClick={() => handleSelectFile(null)}
              />
            )}
            <Button
              type="button"
              label={t("Add")}
              icon="pi pi-plus"
              className="p-button-sm"
              onClick={() => fileInputRef.current?.click()}
            />
            <input
              ref={fileInputRef}
              type="file"
              style={{ display: "none" }}
              onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>
      ) : (
        <Card title={label} subTitle={existing ? existing.name : undefined} className="mb-3">
          <div className="flex gap-2">
            <Button
              type="button"
              label={t("View")}
              icon="pi pi-eye"
              onClick={() => window.open(existing.url, "_blank")}
              className="p-button-text p-button-sm"
            />
            <label className="p-button p-button-text p-button-sm">
              <i className="pi pi-refresh mr-2" />
              {t("Replace")}
              <input
                type="file"
                style={{ display: "none" }}
                onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
              />
            </label>
            <Button
              type="button"
              label={t("Delete")}
              icon={deleting ? "pi pi-spin pi-spinner" : "pi pi-trash"}
              onClick={handleDelete}
              className="p-button-text p-button-danger p-button-sm"
              disabled={deleting}
              loading={deleting}
            />
          </div>
          {(queuedFile || queuedFileName) && (
            <div className="mt-2 text-600">
              {t("Queued")} : {queuedFile?.name || queuedFileName}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default SingleDocumentUploader;
