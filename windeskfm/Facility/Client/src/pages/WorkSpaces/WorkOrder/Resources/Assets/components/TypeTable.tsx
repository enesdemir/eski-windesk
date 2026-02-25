import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "../../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { TypeAddDialog } from "./TypeAddDialog";
import { TypeAdvanceSearch } from "./TypeAdvanceSearch";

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
  selectedWorkspaceId?: string;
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
      selectedWorkspaceId,
    }: Params,
    ref: React.Ref<any>,
  ) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: undefined,
      sortOrder: 1,
      filters: {},
    });

    const [typesData, setTypesData] = useState([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [showAddTypeDialog, setShowTypeAddDialog] = useState<boolean>(false);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [selectedType, setSelectedType] = useState<any>(null);
    const [searchKey, setSearchKey] = useState<string>("");
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
    const [typeCounts, setTypeCounts] = useState(0);

    const { t } = useTranslation(["common"]);
    const dtRef = useRef<any>(null);
    const { toast } = useToast();

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const getTypes = async () => {
      setLoading(true);

      await WorkspaceResourcesService.getWorkspaceTypes(
        resourcesOwner || "WorkSpace",
        {
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
        },
        resourceOwnerId,
      )
        .then((res) => {
          let types = res?.data?.nodeResources?.map((type: any) => {
            return { ...type?.properties, id: type?.identity?.low, realNodeId: type?.realNodeId };
          });

          setTypesData(types);

          // Toplam kayıt sayısını Systems tablosundakiyle aynı mantıkla tahmin et
          setTypeCounts((prevTotal) => {
            if (types.length < lazyParams.rows) {
              return lazyParams.page * lazyParams.rows + types.length;
            }

            const minNeeded = (lazyParams.page + 1) * lazyParams.rows + 1;
            return Math.max(prevTotal, minNeeded);
          });

          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setLoading(false);
        });
    };

    const handleDelete = async () => {
      const type = {
        resourceId: selectedType?.id?.toString(),
        realNodeId: selectedType?.realNodeId?.toString(),
      };

      setLoading(true); // İşlem başlamadan önce loading başlar

      try {
        await WorkspaceResourcesService.removeWorkspaceTypes(
          resourcesOwner || "WorkSpace",
          resourceOwnerId?.toString(),
          [type],
        );

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("Type")} "${selectedType?.name}" ${t("has been removed from workspace successfully")}`,
          life: 3000,
        });

        // getTypes işlemini bekleyelim
        await getTypes(); // İşlem bitene kadar bekle
      } catch (error: any) {
        const errorMessage = error.response ? error.response.data.message : error.message;

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: errorMessage,
          life: 2000,
        });
      } finally {
        setLoading(false); // Hem başarılı hem de hata durumunda loading sonlandırılır
        setDelDia(false); // Dialog kapatılır
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      getTypes();

      console.log("handle reset");
    };

    useEffect(() => {
      getTypes();
    }, [selectedAsset, lazyParams.page, lazyParams.rows, lazyParams.sortField, lazyParams.sortOrder]);

    return (
      <>
        <p className="text-lg">{t("Types")}</p>

        <SignumToolbar addTitle={t("Add Type")} handleAdd={() => setShowTypeAddDialog(true)} />
        <div className="">
          <TypeAdvanceSearch
            setData={setTypesData}
            getItems={getTypes}
            handleGlobalReset={handleReset}
            setItemCounts={setTypeCounts}
            setLoadingCount={setLoading}
            lazyParams={lazyParams}
            setSearchKey={setSearchKey}
            resourceOwnerId={resourceOwnerId}
            setLoading={setLoading}
            visible={advancedSearchVisible}
            setVisible={setAdvancedSearchVisible}
          />
          <SignumDataTable
            title={t("Types")}
            value={typesData}
            tableHeader={t("Workspace's Types")}
            emptyMessage={t("Types Not Found")}
            rows={lazyParams.rows}
            handleDelete={(rowData: any) => {
              setSelectedType(rowData);
              setDelDia(true);
            }}
            loading={loading}
            // currentPageReportTemplate={countTemplate()}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            ref={dtRef}
            totalRecords={typeCounts}
            rowsPerPageOptions={[10, 25, 50]}
          >
            {SignumColumn("name", t("Name"), "name", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}

            {SignumColumn("description", t("Description"), "description", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}
            {SignumColumn("superSet", t("Super Set"), "superSet", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}

            {children}
          </SignumDataTable>

          <TypeAddDialog
            setShowTypeAddDialog={setShowTypeAddDialog}
            showAddTypeDialog={showAddTypeDialog}
            resourceOwnerId={resourceOwnerId}
            getTypes={getTypes}
            addedTypes={typesData}
            resourcesOwner={resourcesOwner}
            selectedWorkspaceId={selectedWorkspaceId}
          />

          <SignumDeleteDialog
            delDia={delDia}
            handleDeleteItem={handleDelete}
            setDelDia={setDelDia}
            itemName={selectedType?.name}
            loading={loading}
            setLoading={setLoading}
          />
        </div>
      </>
    );
  },
);
