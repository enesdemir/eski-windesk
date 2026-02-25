import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import WorkspaceResourcesService from "../../../services/workspaceResources";
import { SignumToolbar } from "@/components/SignumComponents";
import { StructureAddForm } from "@/pages/WorkSpaces/WorkOrder/Resources/Facilities/forms/StructureAddForm";
import useToast from "../../../hooks/useToast";
import { useTranslation } from "react-i18next";
import { StructureImportForm } from "@/pages/WorkSpaces/WorkOrder/Resources/Facilities/forms/StructureImportForm";
import SetSiteFacilityStructure from "@/pages/FacilityStructure/SetSiteFacilityStructureLazy";

export const SiteFacilityStructure = () => {
  const params = useParams();
  const siteId = params.id || "";
  const [showAddDia, setShowAddDia] = useState<boolean>(false);
  const [showAddDocumentDia, setShowAddDocumentDia] = useState<boolean>(false); // Doküman ekleme için state
  const [structuresData, setStructuresData] = useState([]);
  const { t } = useTranslation(["common"]);
  const resourceOwnerId = siteId;
  const resourcesOwner = "WorkSpace";
  const { toast } = useToast();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: undefined,
    sortOrder: 1,
    filters: {},
  });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    getStructures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);
  useEffect(() => {
    if (!showAddDocumentDia) {
      setRefreshKey((prev) => prev + 1);
    }
  }, [showAddDocumentDia]);
  const readFile = () => {
    fetch("../../../../SiteTemplate.xlsx")
      .then((response) => response.blob())
      .then((blob) => {
        // Dosya indirme işlemini başlat
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "SiteTemplate.xlsx"; // İndirilecek dosya adı
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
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
  const getStructures = () => {
    WorkspaceResourcesService.getWorkspaceStructures(
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
      resourceOwnerId,
      resourcesOwner || "WorkSpace",
    )
      .then((res) => {
        let structures = res?.data?.nodeResources?.map((node: any) => {
          return { ...node?.properties, id: node?.id, realNodeId: node?.realNodeId };
        });

        setStructuresData(structures);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  return (
    <div>
      <SignumToolbar
        addTitle={t("Add Facility Structure")}
        // handleAdd={() => setShowAddDia(true)} // tek tek structure eklemeyi kapattık sadece dosya importu açık kaldı
        handleImport={() => setShowAddDocumentDia(true)}
        handleExport={readFile}
      />

      <SetSiteFacilityStructure hiddenToolbar={true} key={refreshKey} resourceOwnerId={resourceOwnerId} />
      {showAddDia && (
        <StructureAddForm
          setShowStructureAddDialog={setShowAddDia}
          showAddStructureDialog={showAddDia}
          resourceOwnerId={resourceOwnerId}
          getStructures={getStructures}
          savedStructures={structuresData}
          resourcesOwner={resourcesOwner}
        />
      )}
      {showAddDocumentDia && (
        <StructureImportForm
          setShowAddDocumentDia={setShowAddDocumentDia}
          showAddDocumentDia={showAddDocumentDia}
          resourceOwnerId={resourceOwnerId}
        />
      )}
    </div>
  );
};
