import React from "react";
import { IColumn } from "@/interfaces/signumTable";
import FileCell from "@/pages/SitesManagement/components/SiteDocumentsComponents/components/FileCell";

interface UseJobApplicationDocumentColumnsProps {
  onPreview: (file: any) => void;
}

export const useJobApplicationDocumentColumns = ({ onPreview }: UseJobApplicationDocumentColumnsProps): IColumn[] => {
  const columns: IColumn[] = [
    {
      field: "fileName",
      header: "File Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          jobApplicationDocumentsWhere: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Document Type",
      field: "documentType",
      template: (rowData: any) => {
        const typeLabels: { [key: string]: string } = {
          CV: "CV",
          COVER_LETTER: "Cover Letter",
          DIPLOMA: "Diploma",
          CERTIFICATE: "Certificate",
          ID_COPY: "ID Copy",
          PHOTO: "Profile Photo",
          REFERENCE: "Reference Letter",
        };
        return <>{typeLabels[rowData?.documentType] || rowData?.documentType || ""}</>;
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          jobApplicationDocumentsWhere: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "File Size",
      field: "fileSize",
      template: (rowData: any) => {
        if (rowData?.fileSize) {
          const sizeInMB = (rowData.fileSize / (1024 * 1024)).toFixed(2);
          return <>{sizeInMB} MB</>;
        }
        return <>-</>;
      },
      sortable: true,
    },
    {
      header: "Upload Date",
      field: "uploadedAt",
      template: (rowData: any) => {
        if (rowData?.uploadedAt) {
          const date = new Date(rowData.uploadedAt);
          return <>{date.toLocaleDateString()}</>;
        }
        return <>-</>;
      },
      sortable: true,
    },
    {
      header: "File",
      field: "fileUrl",
      template: (rowData: any) => {
        return <FileCell rowData={{ ...rowData, url: rowData.fileUrl }} onPreview={onPreview} />;
      },
    },
  ];

  return columns;
};
