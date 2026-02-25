import { useState } from "react";

export interface PendingDeleteItem {
  uid: string;
  labels: string[];
}

export function useApplicationDocuments() {
  const [queuedDocs, setQueuedDocs] = useState<Record<string, File | File[] | null>>({});
  const [savedPresence, setSavedPresence] = useState<Record<string, boolean>>({});
  const [pendingDeletes, setPendingDeletes] = useState<PendingDeleteItem[]>([]);

  function handleQueue(docType: string, file: File | File[] | null, existingUid?: string, existingLabels?: string[]) {
    setQueuedDocs((prev) => ({ ...prev, [docType]: file }));
    if (file && existingUid) {
      setPendingDeletes((prev) => {
        const labels = Array.isArray(existingLabels) && existingLabels.length > 0 ? existingLabels : ["Document"];
        const exists = prev.some((d) => d.uid === existingUid);
        return exists ? prev : [...prev, { uid: existingUid, labels }];
      });
    }
    if (!file && existingUid) setPendingDeletes((prev) => prev.filter((d) => d.uid !== existingUid));
  }

  function handleSavedState(docType: string, exists: boolean) {
    setSavedPresence((prev) => ({ ...prev, [docType]: exists }));
  }

  async function deleteReplacedDocuments(apiBase: string, authToken: string, applicationUid: string) {
    if (!pendingDeletes.length) return;
    const deleteUrl = `${apiBase}fileUpload/deleteFiles/byIdArray`;
    const deleteBody = {
      idLabel: pendingDeletes,
      mainNode: [
        {
          uid: applicationUid,
          labels: ["Application"],
        },
      ],
    } as any;
    await fetch(deleteUrl, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(deleteBody),
    });
  }

  async function uploadQueuedDocuments(apiBase: string, authToken: string, applicationUid: string) {
    const uploadUrl = `${apiBase}fileUpload/addFiles`;
    const uploads: Promise<any>[] = [];
    const doUpload = async (docType: string, file: File) => {
      const body = { uid: applicationUid, labels: ["Application"], key: applicationUid };
      const form = new FormData();
      // Force images like PHOTO to be treated as documents so GraphQL 'documents' relation can read them
      const forcedMime = String(docType).toUpperCase() === "PHOTO" ? "application/octet-stream" : file.type;
      const renamed = new File([file], `${String(docType).toLowerCase()}__${file.name}`, { type: forcedMime });
      form.append("files", renamed);
      form.append("body", JSON.stringify(body));
      await fetch(uploadUrl, { method: "POST", headers: { Authorization: `Bearer ${authToken}` }, body: form });
    };

    for (const [docType, fileOrFiles] of Object.entries(queuedDocs)) {
      if (!fileOrFiles) continue;
      if (Array.isArray(fileOrFiles)) {
        // Multiple files for this document type
        for (const file of fileOrFiles) {
          uploads.push(doUpload(docType, file));
        }
      } else {
        // Single file
        uploads.push(doUpload(docType, fileOrFiles));
      }
    }
    if (uploads.length) await Promise.all(uploads);
  }

  function resetDocumentState() {
    setQueuedDocs({});
    setSavedPresence({});
    setPendingDeletes([]);
  }

  return {
    queuedDocs,
    savedPresence,
    pendingDeletes,
    handleQueue,
    handleSavedState,
    deleteReplacedDocuments,
    uploadQueuedDocuments,
    resetDocumentState,
  };
}
