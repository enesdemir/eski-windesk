import React, { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import AddConsumptionMaterialDialog from "../dialogs/AddConsumptionMaterialDialog";

interface Params {
  queryMaterials: any;
  requestData: any;
  setConsumptionMaterials: any;
  consumptionMaterials: any;
}

const QueryMaterialsTable = ({ queryMaterials, requestData,setConsumptionMaterials,consumptionMaterials }: Params) => {
  const { t } = useTranslation(["common"]);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [showAddConsumptionMaterialForm, setShowAddConsumptionMaterialForm] = useState<boolean>(false);
  return (
    <div className="grid crud-demo">
      <AddConsumptionMaterialDialog
        showAddConsumptionMaterialForm={showAddConsumptionMaterialForm}
        setShowAddConsumptionMaterialForm={setShowAddConsumptionMaterialForm}
        selectedMaterial={selectedMaterial}
        setConsumptionMaterials={setConsumptionMaterials}
        consumptionMaterials={consumptionMaterials}
      />
      <div className="col-12">
        <div>
          <DataTable value={queryMaterials} responsiveLayout="scroll" header={t("Queried Materials")} emptyMessage={t("Materials Not Found")}>
            <Column field="name" header={t("Material Name")}></Column>
            <Column field="warehouseName" header={t("Warehouse")}></Column>
            {/* <Column field="creatorName" header={t("Responsible")}></Column> */}
            <Column field="count" header={t("Count")}></Column>
            <Column field="serialNumber" header={t("Serial Number")}></Column>
            <Column field="description" header={t("Partial No/Description")}></Column>
            <Column
              body={(rowData) => (
                <React.Fragment>
                  <Button
                    disabled={requestData?.status !== "New"}
                    icon="pi pi-plus"
                    className="p-button-rounded p-button-success"
                    aria-label="Add"
                    onClick={() => {
                      setSelectedMaterial(rowData);
                      setShowAddConsumptionMaterialForm(true);
                    }}
                  />
                </React.Fragment>
              )}
            />
          </DataTable>
        </div>
      </div>
    </div>
  );
};

export default QueryMaterialsTable;
