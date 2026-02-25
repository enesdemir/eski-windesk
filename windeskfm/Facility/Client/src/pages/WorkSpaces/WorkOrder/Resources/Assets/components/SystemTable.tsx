import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import WorkspaceResourcesService from "@/services/workspaceResources";
import { SystemAddDialog } from "./SystemAddDialog";
import { SystemAdvanceSearch } from "./SystemAdvanceSearch";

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
}

export const SystemTable = React.forwardRef(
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

    const [systemsData, setSystemsData] = useState([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [showAddSystemDialog, setShowSystemAddDialog] = useState<boolean>(false);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [selectedSystem, setSelectedSystem] = useState<any>(null);
    const [systemCounts, setSystemCounts] = useState<number>(0);
    const [loadingCount, setLoadingCount] = useState<boolean>(false);
    const [searchKey, setSearchKey] = useState<string>("");

    const { t } = useTranslation(["common"]);
    const dtRef = useRef<any>(null);
    const { toast } = useToast();

    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const getSystems = async () => {
      setLoading(true);
      await WorkspaceResourcesService.getWorkspaceSystems(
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
          let systems = res?.data?.nodeResources?.map((system: any) => {
            return { ...system?.properties, id: system?.identity?.low, realNodeId: system?.realNodeId };
          });

          setSystemsData(systems);
          console.log("systems", res?.data);

          // Toplam kayıt sayısını tahmin et:
          // - Eğer dönen kayıt sayısı rows'tan az ise bu son sayfadır → gerçek toplamı biliyoruz.
          // - Eğer eşitse, en az bir kayıt daha olduğunu varsayarak sayfa sayısını bir ileri taşıyoruz.
          setSystemCounts((prevTotal) => {
            if (systems.length < lazyParams.rows) {
              return lazyParams.page * lazyParams.rows + systems.length;
            }

            // En az bir kayıt daha olduğunu varsay (bir sonraki sayfa için)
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
      const system = {
        resourceId: selectedSystem?.id?.toString(),
        realNodeId: selectedSystem?.realNodeId?.toString(),
      };

      setLoading(true); // İşlem başlamadan önce loading başlar

      try {
        await WorkspaceResourcesService.removeWorkspaceSystems(
          resourcesOwner || "WorkSpace",
          resourceOwnerId.toString(),
          [system],
        );

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("System removed from workspace successfully"),
          life: 3000,
        });

        await getSystems(); // Sistemleri yeniden yükle
      } catch (error: any) {
        const errorMessage = error.response ? error.response.data.message : error.message;

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: errorMessage,
          life: 2000,
        });
      } finally {
        setDelDia(false); // Dialog her iki durumda da kapanır
        setLoading(false); // Loading durumu sona erdirilir
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      getSystems();
    };

    useEffect(() => {
      getSystems();
      // Sayfa, satır sayısı veya sıralama değiştiğinde veriyi yeniden çek
    }, [selectedAsset, lazyParams.page, lazyParams.rows, lazyParams.sortField, lazyParams.sortOrder]);


    return (
      <>
        <p className="text-lg">{t("Systems")}</p>
        <SignumToolbar addTitle={t("Add System")} handleAdd={() => setShowSystemAddDialog(true)} />
        <div className="">
          <SystemAdvanceSearch
            setData={setSystemsData}
            setItemCounts={setSystemCounts}
            setLoadingCount={setLoadingCount}
            getItems={getSystems}
            handleGlobalReset={handleReset}
            lazyParams={lazyParams}
            setSearchKey={setSearchKey}
            resourceOwnerId={resourceOwnerId}
            setLoading={setLoading}
            visible={advancedSearchVisible}
            setVisible={setAdvancedSearchVisible}
          />
          <SignumDataTable
            title={t("System")}
            value={systemsData}
            tableHeader={t("Workspace's Systems")}
            emptyMessage={t("Systems Not Found")}
            rows={lazyParams.rows}
            loading={loading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            ref={dtRef}
            totalRecords={systemCounts}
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

            {SignumColumn("description", t("Description"), "description", {
              // filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
              // onFilterApplyClick: () => console.log("onFilterApplyClick"),
              // onFilterClear: () => console.log("onFilterClear"),
              // sortable: true,
              isFilter: false,
            })}

            {children}
          </SignumDataTable>

          <SystemAddDialog
            setShowTypeAddDialog={setShowSystemAddDialog}
            showAddTypeDialog={showAddSystemDialog}
            resourceOwnerId={resourceOwnerId}
            getSystems={getSystems}
            setShowSystemAddDialog={setShowSystemAddDialog}
            addedSystems={systemsData}
            resourcesOwner={resourcesOwner}
          />

          <SignumDeleteDialog
            delDia={delDia}
            handleDeleteItem={handleDelete}
            setDelDia={setDelDia}
            itemName={selectedSystem?.name}
          />
        </div>
      </>
    );
  },
);
