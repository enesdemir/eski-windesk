import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog, SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import WorkspaceResourcesService from "@/services/workspaceResources";
import VirtualScrollDropDown from "@/components/VirtualScrollDropDown";
import { Dropdown } from "primereact/dropdown";
import { useRequestTypesQuery } from "@/graphql/queries/workorder/requestType.queries.general.hooks";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";
import { MultiSelect } from "primereact/multiselect";
import { useAddRequestTypeToWorkSpaceResourcesMutation } from "@/graphql/mutations/workorder/addRequestTypeToWorkSpaceResources.mutation.hooks";
import { useRequestTypeByQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";
import { useIssueRequestTypesQuery } from "@/graphql/queries/workorder/workorderClassification.queries.general.hooks";
import { set } from "react-hook-form";
import { useDeleteRequestTypeFromWorkSpaceResourcesMutation } from "@/graphql/mutations/workorder/deleteRequestTypeFromWorkSpaceResources.mutation.hooks";
// import { SystemAddDialog } from "./SystemAddDialog";
// import { SystemAdvanceSearch } from "./SystemAdvanceSearch";

interface Params {
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
  isActionBodyTemplatePassive?: boolean;
  isAdvanceSearchActive?: boolean;
  actionSelectTemplate?: any;
  selectedAsset?: any;
  resourceOwnerId: string;
  resourcesOwner?: string;
  titleHidden?: boolean;
}

export const TypeTable = React.forwardRef(
  (
    {
      children,
      setSelectedTypes,
      isToolbarActive = true,
      isActionBodyTemplatePassive = false,
      isAdvanceSearchActive = true,
      actionSelectTemplate,
      selectedAsset,
      resourceOwnerId,
      resourcesOwner,
      titleHidden
    }: Params,
    ref: React.Ref<any>,
  ) => {
    const [requestTypes, setRequestTypes] = useState<any[]>([]);
    const [showAddSystemDialog, setShowSystemAddDialog] = useState<boolean>(false);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [selectedType, setSelectedType] = useState<any>(null);
    const [selectedRequestTypes, setSelectedRequestTypes] = useState<any[]>([]);
    const [allSelectedRequestTypes, setAllSelectedRequestTypes] = useState<any[]>([]);

    const { t, i18n } = useTranslation(["common"]);
    const currentLanguage = i18n.language;
    const dtRef = useRef<any>(null);
    const { toast } = useToast();

    const {
      data: dataRequestTypes,
      loading: loadingRequestTypes,
      error: err,
      refetch: refetchRequestTypes,
    } = useRequestTypeByQuery({
      variables: {
        workSpacesWhere2: {
          id: parseInt(resourceOwnerId, 10),
          workSpaceEnvironments: {
            requestTypeBy_SOME: {
              language: currentLanguage,
            },
          },
        },
        requestTypeByConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
        },
      },
    });
    // const {
    //   data: dataRequestTypes2,
    //   loading: loadingRequestTypes2,
    //   error,
    //   refetch,
    // } = useRequestTypesQuery({
    //   // variables: {
    //   //   where: {
    //   //     id: parseInt(resourceOwnerId, 10),
    //   //   },
    //   // },
    // });
    const {
      data,
      loading,
      error: err2,
      refetch,
    } = useIssueRequestTypesQuery({
      variables: {
        where: {
          isDeleted: false,
          language: currentLanguage,
        },
      },
    });

    useEffect(() => {
      getTypes();
    }, [allSelectedRequestTypes, selectedRequestTypes, data, dataRequestTypes]);
    //**************************************************************** */
    const [
      addRequestTypeToWorkSpaceResourcesMutation,
      { loading: addRequestTypeToWorkSpaceResourcesLoading, error: addRequestTypeToWorkSpaceResourcesError },
    ] = useAddRequestTypeToWorkSpaceResourcesMutation();

    const [deleteRequestTypeFromWorkSpaceResourcesMutation, { data: deletedData, loading: deletedLoadimg, error }] =
      useDeleteRequestTypeFromWorkSpaceResourcesMutation();
    //**************************************************************** */
    useEffect(() => {
      if (addRequestTypeToWorkSpaceResourcesError) {
        toast.current?.show({
          severity: "error",
          summary: t("Error Query"),
          detail: addRequestTypeToWorkSpaceResourcesError?.message,
          life: 2000,
        });
      }
    }, [addRequestTypeToWorkSpaceResourcesError]);

    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: undefined,
      sortOrder: 1,
      filters: {},
    });

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const getTypes = async () => {
      console.log("data", data);
      
      if (data?.issueRequestTypes) {
        //setRequestTypes(data?.issueRequestTypes || []);
        if (dataRequestTypes) {
          setRequestTypes(
            dataRequestTypes?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.edges
              ?.filter((val) => val?.node?.language === currentLanguage)
              .map((val) => val?.node) || [],
          );
        }
        console.log("dataRequestTypes : ", requestTypes);
        //setRequestTypes(dataRequestTypes?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeBy || []);
        setAllSelectedRequestTypes(data?.issueRequestTypes || []);
      }
    };

    const confirmDelete = (event: any, rowData: any) => {
      confirmPopup({
        target: event.currentTarget,
        message: "Are you sure you want to remove this request type?",
        icon: "pi pi-exclamation-triangle",
        accept: () => handleDelete(rowData),
      });
    };

    const handleDelete = async (rowData: any) => {
      const system = {
        resourceId: rowData?.id?.toString(),
        realNodeId: rowData?.realNodeId?.toString(),
      };

      // await WorkspaceResourcesService.removeWorkspaceSystems(
      //   resourcesOwner || "WorkSpace",
      //   resourceOwnerId.toString(),
      //   [system],
      // );

      deleteRequestTypeFromWorkSpaceResourcesMutation({
        variables: {
          idCodeArrayInput: {
            id: resourceOwnerId,
            codes: [rowData.code],
          },
        },
      })
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("System removed from workspace successfully"),
            life: 3000,
          });
          refetchRequestTypes();
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.message,
            life: 2000,
          });
        });
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      // getTypes();
    };
    const handleChange = async (val: any) => {
      console.log("value : ", val);
      setSelectedType(val);
    };

    // useEffect(() => {
    //   getTypes();
    // }),
    //   [];

    const actionBodyTemplate = (rowData: any) => {
      return (
        <div className="actions">
          <Button
            icon="pi pi-trash"
            className="p-button-rounded p-button-danger"
            onClick={(e) => confirmDelete(e, rowData)}
          />
        </div>
      );
    };
    const handleSubmit = () => {
      const variables = {
        idCodeArrayInput: {
          id: resourceOwnerId,
          codes: selectedType.map((rt: { code: any }) => rt.code), // changed from 'code' to 'codes'
        },
      };
      console.log("variables : ", variables);
      addRequestTypeToWorkSpaceResourcesMutation({ variables })
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Request Type added."),
            life: 3000,
          });
          setShowSystemAddDialog(false);
          refetchRequestTypes();
        })
        .catch((error: any) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.message,
            life: 2000,
          });
        });
    };
    return (
      <>
        {!titleHidden ? <p className="text-lg">{t("Request Types")}</p> : null }
        <SignumToolbar addTitle={t("Add Request Type")} handleAdd={() => setShowSystemAddDialog(true)} />
        <div className="">
          <DataTable
            key={requestTypes.length} // Add this line
            value={requestTypes}
            rows={10}
            paginator
            showGridlines
            loading={loading || deletedLoadimg}
            rowsPerPageOptions={[10, 25, 50]}
            tableStyle={{ minWidth: "50rem" }}
            currentPageReportTemplate="{first} to {last} of {totalRecords}"
            paginatorTemplate="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink RowsPerPageDropdown"
          >
            <Column field="name" header="Name" style={{ width: "25%" }}></Column>
            <Column field="code" header="Code" style={{ width: "25%" }}></Column>
            <Column field="id" header="ID" style={{ width: "25%" }}></Column>
            <Column body={actionBodyTemplate} header="Actions" style={{ width: "10%" }} />
          </DataTable>
          <ConfirmPopup />
          {/* <SignumDataTable
            datatable
            title={t("Request Type")}
            value={requestTypes}
            tableHeader={t("Request Type")}
            emptyMessage={t("Request Type Not Found")}
            rows={lazyParams.rows}
            ref={dtRef}
            loading={loadingRequestTypes}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            rowsPerPageOptions={[10, 25, 50]}
            handleDelete={(rowData: any) => {
              setSelectedSystem(rowData);
              setDelDia(true);
            }}
          >
            {SignumColumn("name", t("Name"), "name", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}

            {SignumColumn("id", t("Id"), "id", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}

            {children}
          </SignumDataTable> */}

          <SignumGeneralDialog
            title={t("Add Request Type")}
            show={showAddSystemDialog}
            setShow={setShowSystemAddDialog}
            handleFormClose={() => {
              setShowSystemAddDialog(false);
              getTypes();
            }}
            dialogStyle={{ width: "40vw" }}
            handleSubmit={() => {
              console.log("selectedRequestTypes : ", selectedType);
              handleSubmit();
            }}
            //submitButtonLoading={createAnnouncementLoading || updateAnnouncementLoading}

          >
            <MultiSelect
              value={selectedType}
              onChange={(e) => handleChange(e.value)}
              options={allSelectedRequestTypes}
              optionLabel="name"
              placeholder="Select Request Types"
              className="w-full 40vw"
            />
          </SignumGeneralDialog>
          {/* <SystemAddDialog
            setShowTypeAddDialog={setShowSystemAddDialog}
            showAddTypeDialog={showAddSystemDialog}
            resourceOwnerId={resourceOwnerId}
            getSystems={getSystems}
            setShowSystemAddDialog={setShowSystemAddDialog}
            addedSystems={systemsData}
            resourcesOwner={resourcesOwner}
          /> */}

          <SignumDeleteDialog
            delDia={delDia}
            handleDeleteItem={handleDelete}
            setDelDia={setDelDia}
            itemName={selectedType?.name}
          />
        </div>
      </>
    );
  },
);
