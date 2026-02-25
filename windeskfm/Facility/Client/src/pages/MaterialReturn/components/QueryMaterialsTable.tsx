import React, { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import AddReturnMaterialDialog from "../dialogs/AddReturnMaterialDialog";

interface Params {
  queryMaterials: any;
  requestData: any;
  setReturnMaterials: any;
  returnMaterials: any;
}

const QueryMaterialsTable = ({ queryMaterials, requestData,setReturnMaterials,returnMaterials }: Params) => {
  const { t } = useTranslation(["common"]);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [showAddReturnMaterialForm, setShowAddReturnMaterialForm] = useState<boolean>(false);
  return (
    <div className="grid crud-demo">
      <AddReturnMaterialDialog
        showAddReturnMaterialForm={showAddReturnMaterialForm}
        setShowAddReturnMaterialForm={setShowAddReturnMaterialForm}
        selectedMaterial={selectedMaterial}
        setReturnMaterials={setReturnMaterials}
        returnMaterials={returnMaterials}
      />
      <div className="col-12">
        <div>
          <DataTable value={queryMaterials} responsiveLayout="scroll" header={t("Queried Materials")} emptyMessage={t("Materials Not Found")}>
            <Column field="name" header={t("Material Name")}></Column>
            <Column field="warehouseName" header={t("Warehouse")}></Column>
            <Column field="creatorName" header={t("Responsible")}></Column>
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
                      setShowAddReturnMaterialForm(true);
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
