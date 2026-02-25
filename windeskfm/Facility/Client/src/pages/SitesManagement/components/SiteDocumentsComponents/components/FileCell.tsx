import React from "react";
import { useTranslation } from "react-i18next";
import { getFileExtension, isDocument, getImageSrc, downloadFile } from "../utils/fileUtils";

interface FileCellProps {
  rowData: any;
  onPreview: (file: any) => void;
}

export const FileCell: React.FC<FileCellProps> = ({ rowData, onPreview }) => {
  const { t } = useTranslation(["common"]);

  if (!rowData?.url) {
    return <span className="text-gray-500">No file</span>;
  }

  const fileName = rowData.fileName || rowData.name || "Unknown file";

  return (
    <div className="flex align-items-center flex-wrap" style={{ padding: "1rem" }}>
      <div className="flex align-items-center" style={{ width: "75%" }}>
        {isDocument(fileName, rowData.url) ? (
          <img
            alt={fileName}
            title={fileName}
            role="presentation"
            width={60}
            height={80}
            src={`/documentIcons/${getFileExtension(fileName, rowData.url)}.png`}
            style={{ marginRight: "1rem" }}
            onError={(e) => {
              e.currentTarget.src = "/documentIcons/null-doc.png";
            }}
          />
        ) : (
          <img
            alt={fileName}
            title={fileName}
            role="presentation"
            width={60}
            height={80}
            src={getImageSrc(fileName, rowData.url)}
            style={{
              marginRight: "1rem",
              objectFit: "cover",
              border: "1px solid #e0e0e0",
              borderRadius: "4px",
            }}
            onError={(e) => {
              e.currentTarget.src = "/documentIcons/null-doc.png";
            }}
          />
        )}
        <div className="flex flex-column gap-1">
          <span className="font-medium text-sm" title={fileName}>
            {fileName.length > 25 ? `${fileName.substring(0, 25)}...` : fileName}
          </span>
          <span className="text-xs text-500">{getFileExtension(fileName, rowData.url).toUpperCase()} File</span>
        </div>
      </div>
      <div className="flex gap-1" style={{ width: "25%", justifyContent: "flex-end" }}>
        <button
          className="p-button p-button-primary p-button-sm"
          onClick={() => onPreview(rowData)}
          title={t("View File")}
          style={{ padding: "0.5rem" }}
        >
          <i className="pi pi-eye"></i>
        </button>
        <button
          className="p-button p-button-secondary p-button-sm"
          onClick={() => downloadFile(rowData.url, fileName)}
          title={t("Download File")}
          style={{ padding: "0.5rem" }}
        >
          <i className="pi pi-download"></i>
        </button>
      </div>
    </div>
  );
};

export default FileCell;
