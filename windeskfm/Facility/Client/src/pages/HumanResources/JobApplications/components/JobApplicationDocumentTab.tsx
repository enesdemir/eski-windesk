import React, { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Toast } from "primereact/toast";
import { useAppSelector } from "@/app/hook";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { SignumToolbar } from "@/components/SignumComponents";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import useTable from "@/hooks/useTable";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import {
  JobApplicationDocumentTypes,
  JobApplicationDocumentTabConfig,
  JOB_APPLICATION_DOCUMENT_CONFIGS,
} from "../types/JobApplicationDocumentTypes";
import JobApplicationDocumentForm from "./JobApplicationDocumentForm";
import FilePreviewModal from "@/pages/SitesManagement/components/SiteDocumentsComponents/components/FilePreviewModal";
import { useJobApplicationDocumentColumns } from "../hooks/useJobApplicationDocumentColumns";
import { useJobApplicationDocumentsQuery } from "@/graphql/queries/employee/jobApplication.queries.general.hooks";

interface JobApplicationDocumentTabProps {
  documentType: JobApplicationDocumentTypes;
  applicantUid?: string;
  applicationUid?: string;
  siteUid?: string;
}

export const JobApplicationDocumentTab: React.FC<JobApplicationDocumentTabProps> = ({
  documentType,
  applicantUid,
  applicationUid,
  siteUid,
}) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const toastRef = useRef<Toast>(null);

  // Get configuration for this document type
  const config: JobApplicationDocumentTabConfig = JOB_APPLICATION_DOCUMENT_CONFIGS[documentType];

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
    setSelectedDocUrl(file.fileUrl || file.url);
    setPreviewVisible(true);
  };

  const closeFilePreview = () => {
    setPreviewVisible(false);
    setSelectedDoc(null);
    setSelectedDocUrl("");
  };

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
  const columns = useJobApplicationDocumentColumns({ onPreview: openFilePreview });

  // GraphQL query for job application documents
  const appWhere = applicationUid
    ? { uid: applicationUid }
    : applicantUid
      ? { applicant: { uid: applicantUid } }
      : undefined;

  const {
    data: documentsData,
    loading: documentsLoading,
    error: documentsError,
    refetch: documentsRefetch,
  } = useJobApplicationDocumentsQuery({
    variables: {
      where: {
        uid: siteUid,
      },
      documentsWhere2: {
        isDeleted: false,
        uid_NOT: null,
      },
    },
    skip: !applicantUid && !applicationUid,
  });

  // Data mapper for the table
  const documentsMapper = (queryResult: any) => {
    const documents = queryResult?.applications?.[0]?.documents || [];
    const total = documents.length;
    return {
      data: documents,
      totalCount: total,
    };
  };

  const documentsQueryResult = {
    data: documentsMapper(documentsData),
    loading: documentsLoading,
    error: documentsError,
    refetch: documentsRefetch,
  };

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
      variables: {
        options: {
          limit: lazyParams.rows,
          offset: lazyParams.first,
        },
      },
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
        jobApplicationDocumentsWhere: {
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
            <JobApplicationDocumentForm
              visible={formDia}
              onHide={handleFormClose}
              onSubmit={handleFormSubmit}
              config={config}
              isEditMode={!!editableId}
              editingData={editingData}
              toastRef={toastRef}
              applicantUid={applicantUid}
              applicationUid={applicationUid}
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

export default JobApplicationDocumentTab;
