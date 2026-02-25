import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "primereact/button";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Tag } from "primereact/tag";
import { TabView, TabPanel } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import ListEmptyComponent from "@/components/General/ListEmptyComponent";
import WarehouseAddItemForm from "./forms/WarehouseAddItemForm";
import { WarehouseTransferForm } from "./forms/WarehouseTransferForm";
import { WarehouseFallInStockForm } from "./forms/WarehouseFallInStockForm";
import WarehouseInOutOperationsTab from "./components/WarehouseInOutOperationsTab";
import WarehouseTransferOperationsTab from "./components/WarehouseTransferOperationsTab";
import WarehouseStockStatusTab from "./components/WarehouseStockStatusTab";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";

export default function WarehouseDetailPage() {
  const { uid } = useParams<{ uid: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const [warehouseData, setWarehouseData] = useState<any>(location.state?.warehouseData || null);

  // Fetch warehouse data if not available from navigation state
  const { data: warehouseQueryData, loading: warehouseLoading } = useWarehousesQuery({
    variables: {
      where: {
        uid: uid,
      },
    },
    skip: !uid || !!warehouseData, // Skip query if uid is not available or warehouseData already exists
  });

  // Update warehouseData when query data is available
  useEffect(() => {
    if (warehouseQueryData?.warehouses?.[0]) {
      setWarehouseData(warehouseQueryData.warehouses[0]);
    }
  }, [warehouseQueryData]);
  const [addDia, setAddDia] = useState(false);
  const [editableId, setEditableId] = useState<number | null>(null);
  const [transferModal, setTransferModal] = useState(false);
  const [fallInStockModal, setFallInStockModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefreshTables = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleFallInStockFormClose = () => {
    setFallInStockModal(false);
  };

  const handleAddItem = async () => {
    setAddDia(!addDia);
  };
  const handleTransferItem = async () => {
    setTransferModal(!transferModal);
  };
  const handleFallInStock = async () => {
    setFallInStockModal(!fallInStockModal);
  };

  const handleTransferFormClose = () => {
    setTransferModal(false);
  };

  const handleFormClose = () => {
    setAddDia(false);
    setEditableId(null);
  };

  useEffect(() => {
    if (warehouseData?.name) {
      document.title = warehouseData.name;
      
      const currentName = searchParams.get("name");
      if (currentName !== warehouseData.name) {
        const nextSearch = new URLSearchParams(searchParams);
        nextSearch.set("name", warehouseData.name);
        navigate({ search: nextSearch.toString() }, { replace: true });
      }
    }
    return () => {
      document.title = "Windesk";
    };
  }, [warehouseData, location.pathname, navigate]);

  const getWarehouseTypeLabel = (type: string) => {
    const typeMap: { [key: string]: string } = {
      Physical_Warehouse: t("Physical Warehouse"),
      Virtual_Warehouse: t("Virtual Warehouse"),
      Vehicle_Warehouse: t("Vehicle Warehouse"),
    };
    return typeMap[type] || type;
  };

  // Show loading state
  if (warehouseLoading) {
    return (
      <div className="grid">
        <div className="col-12">
          <div className="card">
            <div className="flex justify-content-center align-items-center" style={{ minHeight: "300px" }}>
              <i className="pi pi-spin pi-spinner" style={{ fontSize: "2rem" }}></i>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid">
      {warehouseData ? (
        <div className="col-12">
          <div className="card">
            <Accordion>
              <AccordionTab
                header={
                  <div className="flex align-items-center gap-3">
                    <div className="flex-1">
                      <div className="font-bold text-lg">{warehouseData.name}</div>
                      <div className="text-600 text-sm mt-1">
                        {t("Code")}: {warehouseData.code}
                      </div>
                    </div>
                    <Tag
                      value={warehouseData.status ? t("Active") : t("Passive")}
                      severity={warehouseData.status ? "success" : "danger"}
                    />
                  </div>
                }
              >
                <div className="flex flex-wrap align-items-center gap-4 py-2">
                  <div className="flex align-items-center gap-2">
                    <i className="pi pi-box text-xl text-primary"></i>
                    <div>
                      <div className="text-xs text-600">{t("Warehouse Type")}</div>
                      <div className="text-900 font-semibold">{getWarehouseTypeLabel(warehouseData.type)}</div>
                    </div>
                  </div>

                  <div className="border-left-1 surface-border" style={{ height: "40px" }}></div>

                  <div className="flex align-items-center gap-2">
                    <i className="pi pi-th-large text-xl text-primary"></i>
                    <div>
                      <div className="text-xs text-600">{t("Area")}</div>
                      <div className="text-900 font-semibold">{warehouseData.area} m²</div>
                    </div>
                  </div>

                  <div className="border-left-1 surface-border" style={{ height: "40px" }}></div>

                  <div className="flex align-items-center gap-2">
                    <i className="pi pi-building text-xl text-primary"></i>
                    <div>
                      <div className="text-xs text-600">{t("Volume")}</div>
                      <div className="text-900 font-semibold">{warehouseData.volume} m³</div>
                    </div>
                  </div>

                  <div className="border-left-1 surface-border" style={{ height: "40px" }}></div>

                  <div className="flex align-items-center gap-2">
                    <i className="pi pi-clock text-xl text-primary"></i>
                    <div>
                      <div className="text-xs text-600">{t("Working Hours")}</div>
                      <div className="text-900 font-semibold">
                        {warehouseData.openingTime || "-"} - {warehouseData.closingTime || "-"}
                      </div>
                    </div>
                  </div>
                </div>

                {warehouseData.description && (
                  <div className="flex align-items-start gap-2 pt-3 border-top-1 surface-border mt-2">
                    <i className="pi pi-info-circle text-xl text-primary"></i>
                    <div>
                      <div className="text-xs text-600">{t("Description")}</div>
                      <div className="text-900">{warehouseData.description}</div>
                    </div>
                  </div>
                )}
              </AccordionTab>
            </Accordion>
          </div>
          {warehouseData?.status && (
            <div className="p-3">
              <Button
                icon="pi pi-sign-in"
                className="p-button-rounded mr-2"
                onClick={() => handleAddItem()}
                severity="success"
                label={t("Stock In")}
              />
              <Button
                icon="pi pi-arrow-right-arrow-left"
                className="p-button-rounded mr-2 "
                severity="help"
                label={t("Stock Transfer")}
                onClick={() => handleTransferItem()}
              />
              <Button
                icon="pi pi-sign-out"
                className="p-button-rounded mr-2"
                onClick={() => handleFallInStock()}
                severity="warning"
                label={t("Stock Out")}
              />
            </div>
          )}

          <div className="card">
            <TabView>
              <TabPanel header={t("In/Out Operations")}>
                <WarehouseInOutOperationsTab key={`inout-${refreshKey}`} warehouseName={warehouseData.name} />
              </TabPanel>
              <TabPanel header={t("Transfer Operations")}>
                <WarehouseTransferOperationsTab key={`transfer-${refreshKey}`} />
              </TabPanel>
              <TabPanel header={t("Stock Status")}>
                <WarehouseStockStatusTab refreshKey={refreshKey} />
              </TabPanel>
            </TabView>
          </div>

          {addDia && (
            <WarehouseAddItemForm
              editableId={null}
              handleFormClose={handleFormClose}
              loading={false}
              warehouseUid={uid}
              onSuccess={handleRefreshTables}
            />
          )}
          {transferModal && (
            <WarehouseTransferForm
              show={transferModal}
              handleFormClose={handleTransferFormClose}
              fromWarehouseUid={uid}
              onSuccess={handleRefreshTables}
            />
          )}
          {fallInStockModal && (
            <WarehouseFallInStockForm
              show={fallInStockModal}
              handleFormClose={handleFallInStockFormClose}
              warehouseUid={uid}
              onSuccess={handleRefreshTables}
            />
          )}
        </div>
      ) : (
        <ListEmptyComponent message={t("Warehouse not found")} />
      )}
    </div>
  );
}
