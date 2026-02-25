import React, { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Toast } from "primereact/toast";
import { useAppSelector } from "@/app/hook";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { SignumToolbar } from "@/components/SignumComponents";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import useTable from "@/hooks/useTable";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { DocumentTypes, DocumentTabConfig, DOCUMENT_TAB_CONFIGS } from "../types/DocumentTypes";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { useDocumentsQuery } from "@/graphql/queries/site/getDocuments.queries.general.hooks";
import CommonDocumentForm from "./CommonDocumentForm";
import FilePreviewModal from "./FilePreviewModal";
import { useDocumentColumns } from "../hooks/useDocumentColumns";

interface CommonDocumentTabProps {
  documentType: DocumentTypes;
}

export const CommonDocumentTab: React.FC<CommonDocumentTabProps> = ({ documentType }) => {
  const params = useParams();
  const siteId = params.id || "";
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const toastRef = useRef<Toast>(null);

  // Get configuration for this document type
  const config: DocumentTabConfig = DOCUMENT_TAB_CONFIGS[documentType];

  // State management
  const [formDia, setFormDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<null>(null);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [editingData, setEditingData] = useState<any>(null);

  // Preview states
  const [previewVisible, setPreviewVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<string>("");
  const [selectedDoc, setSelectedDoc] = useState<any>(null);

  const { lazyParams, setLazyParams } = useLazyParams();

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Preview functions
  const openFilePreview = (file: any) => {
    setSelectedDoc(file);
    setSelectedDocUrl(file.url);
    setPreviewVisible(true);
  };

  const closeFilePreview = () => {
    setPreviewVisible(false);
    setSelectedDoc(null);
    setSelectedDocUrl("");
  };

  // Get site data
  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListError,
  } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  // Table configuration
  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
    },
    isGeneralSearch: true,
  };

  // Get columns configuration
  const columns = useDocumentColumns({ onPreview: openFilePreview });

  // Data mapper for the table
  const documentsMapper = (queryResult: any) => {
    const documents = queryResult?.documents || [];
    console.log("--------->:", documents);
    return {
      data: documents,
      totalCount: documents.length, // Since we don't have connection with totalCount, use array length
    };
  };

  // Documents Query with proper GraphQL hook
  const documentsQueryResult = useDocumentsQuery({
    variables: {
      documentsWhere2: {
        AND: [
          {
            Site: {
              workSpace_ALL: {
                referenceId: siteId,
              },
            },
          },
          {
            type_IN: [config.documentType],
          },
          {
            isDeleted: false,
          },
        ],
      },
    },
    skip: !siteId, // Skip query if no siteId
  });

  const tableContext = useTable({
    columns,
    dataMapper: documentsMapper,
    query: (context: any) => ({
      data: documentsQueryResult.data,
      loading: documentsQueryResult.loading,
      error: documentsQueryResult.error,
      refetch: documentsQueryResult.refetch,
    }),
    queryContext: {
      variables: {},
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        documentsWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  // Handle edit action
  function handleEdit(item: any) {
    setEditingData(item);
    setEditableId(item?.id || item?.uid);
    setFormDia(true);
  }

  // Handle form close
  const handleFormClose = () => {
    setEditableId(null);
    setEditingData(null);
    setFormDia(false);
  };

  // Handle form submit
  const handleFormSubmit = (result: { isEdit: boolean }) => {
    setEditableId(null);
    setEditingData(null);
    // Refetch documents after form submission
    if (documentsQueryResult.refetch && typeof documentsQueryResult.refetch === "function") {
      documentsQueryResult.refetch();
    }
    setFormDia(false);
  };

  return (
    <>
      <Toast ref={toastRef} />
      <SignumToolbar handleAdd={() => setFormDia(true)} />

      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SignumTable registerTable={tableContext} />
          </div>

          {formDia && (
            <CommonDocumentForm
              visible={formDia}
              onHide={handleFormClose}
              onSubmit={handleFormSubmit}
              config={config}
              isEditMode={!!editableId}
              editingData={editingData}
              toastRef={toastRef}
            />
          )}

          <FilePreviewModal
            visible={previewVisible}
            onHide={closeFilePreview}
            selectedDoc={selectedDoc}
            selectedDocUrl={selectedDocUrl}
          />
        </div>
      </div>
    </>
  );
};

export default CommonDocumentTab;
