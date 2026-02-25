import React, { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FileUpload } from "primereact/fileupload";
import { Button } from "primereact/button";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

interface CommonFileUploadProps {
  files: any[];
  setFiles: React.Dispatch<React.SetStateAction<any[]>>;
  title?: string;
  maxFileSize?: number;
  acceptedTypes?: string;
  multiple?: boolean;
  onUpload?: (files: any[], uploadedUid?: string) => Promise<void>;
  uploadEndpoint?: string;
  uploadPayloadBuilder?: (file: any, additionalData?: any) => FormData;
  additionalUploadData?: any;
  disabled?: boolean;
  showPreview?: boolean;
  className?: string;
  height?: string;
  editMode?: boolean;
  existingDocuments?: any[];
  type?: string; // Document type for filtering
  description?: string; // Document description
}

const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"] as const;
const imageExtensions = ["jpeg", "jpg", "png"] as const;

export const CommonFileUpload: React.FC<CommonFileUploadProps> = ({
  files,
  setFiles,
  title = "Upload Files",
  maxFileSize = 10000000, // 10MB default
  acceptedTypes = "/*",
  multiple = true,
  onUpload,
  uploadEndpoint,
  uploadPayloadBuilder,
  additionalUploadData,
  disabled = false,
  showPreview = true,
  className = "",
  height = "auto",
  editMode = false,
  existingDocuments = [],
  type = "OTHER", // Default type
  description = "null", // Default description
}) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const [token] = useState(auth.auth.token);

  // File utility functions
  const getFileExtension = (file: any, key: "name"): string | undefined => {
    // First try to get extension from the specified key
    const fromKey = file[key]?.split(".").pop();
    if (fromKey && fromKey !== file[key]) {
      return fromKey;
    }

    // If no extension found, try fileName
    if (file.fileName) {
      const fromFileName = file.fileName.split(".").pop();
      if (fromFileName && fromFileName !== file.fileName) {
        return fromFileName;
      }
    }

    // If still no extension, try to extract from URL
    if (file.url || file.objectURL) {
      const url = file.url || file.objectURL;
      const urlPath = url.split("?")[0]; // Remove query params
      const fromUrl = urlPath.split(".").pop();
      if (fromUrl && fromUrl !== urlPath) {
        return fromUrl;
      }
    }

    return undefined;
  };

  const isDocument = (file: any): boolean => {
    const ext = getFileExtension(file, "name") as any;
    const mime = file?.type as string | undefined;
    return (
      documentExtensions.includes(ext) ||
      (!!mime &&
        (mime.includes("pdf") ||
          mime.includes("msword") ||
          mime.includes("officedocument") ||
          mime.includes("spreadsheet") ||
          mime.includes("excel")))
    );
  };

  const isImage = (file: any): boolean => {
    const ext = getFileExtension(file, "name") as any;
    const mime = file?.type as string | undefined;
    return imageExtensions.includes(ext) || (!!mime && mime.includes("image"));
  };

  const getImageSrc = (file: any): string => {
    if (isImage(file)) {
      return file.objectURL ?? file.url ?? "/documentIcons/null-doc.png";
    }
    const fileExt = getFileExtension(file, "name");
    return fileExt ? `/documentIcons/${fileExt}.png` : "/documentIcons/null-doc.png";
  };

  const removeFile = (rfile: any) => {
    setFiles(files.filter((file: any) => file.name !== rfile.name));
  };

  const convertToFile = async (doc: any): Promise<any> => {
    // If it already has the required properties, just return it
    if (doc.isExisting || (doc.name && doc.url && doc.objectURL)) {
      return doc;
    }

    // Otherwise, create a file-like object without fetching
    return {
      name: doc.name,
      url: doc.url,
      objectURL: doc.url,
      type: doc.type || "application/octet-stream",
      size: doc.size || 0,
      isExisting: true,
      ...doc,
    };
  };

  // Default upload handler using axios
  const defaultUploadHandler = async (filesToUpload: any[], targetUid?: string) => {
    if (!uploadEndpoint || !targetUid) return;

    try {
      const config = {
        headers: {
          "content-type": "multipart/form-data",
          Authorization: "Bearer " + token,
        },
      };

      for (const file of filesToUpload) {
        let formData: FormData;

        if (uploadPayloadBuilder) {
          formData = uploadPayloadBuilder(file, { ...additionalUploadData, targetUid, type, description });
        } else {
          // Default form data structure
          formData = new FormData();
          formData.append("files", file);
          formData.append("name", file.name);
          formData.append("description", description ?? ""); // Use configurable description
          formData.append("type", type ?? "OTHER"); // Use configurable type
          if (additionalUploadData) {
            Object.keys(additionalUploadData).forEach((key) => {
              formData.append(key, additionalUploadData[key]);
            });
          }
          if (targetUid) {
            formData.append("subscriptionUid", targetUid);
          }
        }

        const response = await axios.post(uploadEndpoint, formData, config);
        console.log("Uploaded:", file.name, response.data);
      }
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  };

  // Handle file upload
  const handleUpload = async (targetUid?: string) => {
    if (onUpload) {
      await onUpload(files, targetUid);
    } else {
      await defaultUploadHandler(files, targetUid);
    }
  };

  // Handle file selection
  const handleFileSelect = (e: any) => {
    for (let i = 0; i < e.originalEvent.target.files.length; i++) {
      const selectedFile = e.originalEvent.target.files[i];
      if (selectedFile && selectedFile.size <= maxFileSize) {
        // In edit mode, replace the existing file; otherwise append
        if (editMode) {
          setFiles([selectedFile]);
        } else {
          setFiles((prev: any) => [...prev, selectedFile]);
        }
      }
    }
  };

  // Convert existing documents to files in edit mode
  useEffect(() => {
    if (editMode && existingDocuments && existingDocuments.length > 0) {
      console.log("🔍 Existing documents:", existingDocuments);
      setFiles([]);
      Promise.all(existingDocuments.map((d: any) => (d instanceof File ? d : convertToFile(d)))).then(
        (convertedFiles) => {
          console.log("✅ Converted files:", convertedFiles);
          setFiles(convertedFiles);
        },
      );
    }
  }, [existingDocuments]);

  const lastInitKey = useRef<string | null>(null);
  // Do not inject existing documents into files in edit mode to avoid duplicate uploads.

  const itemTemplate = () => {
    return null;
  };

  return (
    <div className={`maintenance-file-upload-div pt-3 ${className}`} style={{ height }}>
      <div className="card">
        <h6 style={{ marginBottom: "0.5em" }}>{t(title)}</h6>
        <FileUpload
          maxFileSize={maxFileSize}
          customUpload={true}
          onSelect={handleFileSelect}
          auto={true}
          multiple={multiple}
          accept={acceptedTypes}
          disabled={disabled}
          chooseOptions={{
            icon: "pi pi-fw pi-upload",
            label: t("Choose"),
            className: "p-button-text file-upload-create-task",
            iconOnly: true,
          }}
          emptyTemplate={<p className="m-0 text-center">{t("Select File")}</p>}
          invalidFileSizeMessageSummary={""}
          itemTemplate={itemTemplate}
          invalidFileSizeMessageDetail={t(`Maximum upload size is ${Math.floor(maxFileSize / 1000000)} MB.`)}
        />

        {/* Existing Document Preview (edit mode) */}
        {showPreview &&
          editMode &&
          (!files || files.length === 0) &&
          existingDocuments &&
          existingDocuments.length > 0 && (
            <div className="uploaded-files-section">
              {existingDocuments.map((doc: any, index: number) => (
                <div
                  className="flex align-items-center flex-wrap"
                  style={{ padding: "2rem 1rem" }}
                  key={`doc-${index}`}
                >
                  <div className="flex align-items-center" style={{ width: "80%" }}>
                    {isImage(doc) ? (
                      <img
                        alt={doc.name || doc.fileName}
                        title={doc.name || doc.fileName}
                        role="presentation"
                        src={getImageSrc(doc)}
                        width={100}
                      />
                    ) : (
                      <img
                        alt={doc.name || doc.fileName}
                        title={doc.name || doc.fileName}
                        role="presentation"
                        width={100}
                        src={getImageSrc(doc)}
                      />
                    )}
                    <Button
                      label={doc?.name || doc?.fileName}
                      link
                      onClick={() => window.open(doc?.url)}
                      disabled={!doc?.url}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* File Preview Section */}
        {showPreview && files.length > 0 && (
          <div className="uploaded-files-section">
            {files.map((file: any, index: number) => (
              <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }} key={index}>
                <div className="flex align-items-center" style={{ width: "80%" }}>
                  {isImage(file) ? (
                    <img alt={file.name} title={file.name} role="presentation" src={getImageSrc(file)} width={100} />
                  ) : (
                    <img alt={file.name} title={file.name} role="presentation" width={100} src={getImageSrc(file)} />
                  )}
                  <Button
                    label={file?.name}
                    link
                    onClick={() => window.open(file?.objectURL || file?.url)}
                    disabled={!file?.url && !file?.objectURL}
                  />
                </div>
                <Button
                  type="button"
                  icon="pi pi-times"
                  className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                  onClick={() => removeFile(file)}
                  disabled={disabled}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommonFileUpload;
