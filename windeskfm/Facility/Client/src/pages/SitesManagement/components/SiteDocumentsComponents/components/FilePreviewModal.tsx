import React from "react";
import { useTranslation } from "react-i18next";
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import FileViewerComponent from "../../../../WorkOrderGraphQL/components/FileViewer/FileViewerComponent";
import ExcelViewerComponent from "../../../../WorkOrderGraphQL/components/FileViewer/ExcelFileViewerComponent";
import { getFileExtension, isImage, isDocument, downloadFile } from "../utils/fileUtils";

interface FilePreviewModalProps {
  visible: boolean;
  onHide: () => void;
  selectedDoc: any;
  selectedDocUrl: string;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ visible, onHide, selectedDoc, selectedDocUrl }) => {
  const { t } = useTranslation(["common"]);

  if (!selectedDoc) return null;

  const fileName = selectedDoc.fileName || selectedDoc.name;

  return (
    <SignumGeneralDialog
      show={visible}
      setShow={() => onHide()}
      dialogStyle={{ width: "70vw" }}
      onHide={onHide}
      handleDownload={(e: any) => {
        e.preventDefault();
        downloadFile(selectedDocUrl, fileName || "file");
      }}
    >
      <div className="file-preview-container">
        {/* Image Preview */}
        {isImage(fileName, selectedDocUrl) && (
          <img src={selectedDocUrl} alt={fileName} style={{ width: "100%", height: "auto", maxHeight: "70vh" }} />
        )}

        {/* PDF Preview */}
        {getFileExtension(fileName, selectedDocUrl) === "pdf" && (
          <DocViewer
            pluginRenderers={DocViewerRenderers}
            prefetchMethod="GET"
            documents={[
              {
                uri: selectedDocUrl,
                fileType: "pdf",
                fileName: fileName,
              },
            ]}
            style={{ height: "70vh" }}
          />
        )}

        {/* Word Document Preview */}
        {getFileExtension(fileName, selectedDocUrl) === "docx" && (
          <FileViewerComponent selectedFilePath={selectedDocUrl} selectedFileType="docx" />
        )}

        {/* Excel Preview */}
        {getFileExtension(fileName, selectedDocUrl) === "xlsx" && (
          <ExcelViewerComponent
            selectedFilePath={selectedDocUrl}
            downloadMessage={t("Document has been Downloaded.")}
          />
        )}

        {/* DOC files using DocViewer */}
        {getFileExtension(fileName, selectedDocUrl) === "doc" && (
          <DocViewer
            pluginRenderers={DocViewerRenderers}
            prefetchMethod="GET"
            documents={[
              {
                uri: selectedDocUrl,
                fileType: "doc",
                fileName: fileName,
              },
            ]}
            style={{ height: "70vh" }}
          />
        )}

        {/* XLS files using DocViewer */}
        {getFileExtension(fileName, selectedDocUrl) === "xls" && (
          <DocViewer
            pluginRenderers={DocViewerRenderers}
            prefetchMethod="GET"
            documents={[
              {
                uri: selectedDocUrl,
                fileType: "xls",
                fileName: fileName,
              },
            ]}
            style={{ height: "70vh" }}
          />
        )}

        {/* Fallback for unsupported file types */}
        {!isImage(fileName, selectedDocUrl) && !isDocument(fileName, selectedDocUrl) && (
          <div className="text-center p-4">
            <i className="pi pi-file" style={{ fontSize: "3rem", color: "#6c757d" }}></i>
            <p className="mt-3">{t("Preview not available for this file type")}</p>
            <p className="text-sm text-gray-500">{fileName}</p>
          </div>
        )}
      </div>
    </SignumGeneralDialog>
  );
};

export default FilePreviewModal;
