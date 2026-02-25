import React from "react";
import { IColumn } from "@/interfaces/signumTable";
import FileCell from "../components/FileCell";

interface UseDocumentColumnsProps {
  onPreview: (file: any) => void;
}

export const useDocumentColumns = ({ onPreview }: UseDocumentColumnsProps): IColumn[] => {
  const columns: IColumn[] = [
    {
      field: "name",
      header: "Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          documentsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Description",
      field: "description",
      template: (rowData: any) => {
        return <>{rowData?.description || ""}</>;
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          documentsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "File Upload Date",
      field: "createdAt",
      template: (rowData: any) => {
        if (rowData?.createdAt) {
          const date = new Date(rowData.createdAt);
          return <>{date.toLocaleDateString()}</>;
        }
        return <>-</>;
      },
      sortable: true,
    },
    {
      header: "Uploaded By",
      field: "uploadedBy",
      template: (rowData: any) => {
        return <>{rowData?.uploadedBy || ""}</>;
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          documentsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
      sortable: true,
    },
    {
      header: "File",
      field: "url",
      template: (rowData: any) => {
        return <FileCell rowData={rowData} onPreview={onPreview} />;
      },
    },
  ];

  return columns;
};
