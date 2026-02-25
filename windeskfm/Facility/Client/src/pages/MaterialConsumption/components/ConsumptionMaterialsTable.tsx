import React from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

interface Params {
  consumptionMaterials: any;
  setConsumptionMaterials: any;
  requestData: any;
}

const ConsumptionMaterialsTable = ({ consumptionMaterials,setConsumptionMaterials,requestData }: Params) => {
  const { t } = useTranslation(["common"]);

  
  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <div>
          <DataTable value={consumptionMaterials} responsiveLayout="scroll" header={t("Consumption Materials")}>
            <Column field="name" header={t("Material Name")}></Column>
            <Column field="warehouseName" header={t("Warehouse")}></Column>
            <Column field="creatorName" header={t("Responsible")}></Column>
            <Column field="count" header={t("WareHouse Count")}></Column>
            <Column field="consumptionCount" header={t("Consumption Count")}></Column>
            <Column field="serialNumber" header={t("Serial Number")}></Column>
            <Column field="description" header={t("Partial No/Description")}></Column>
            <Column field="costCenterName" header={t("Cost Center")}></Column>
            <Column field="spaceName" header={t("Location")}></Column>
            <Column
              body={(rowData) => (
                <React.Fragment>
                  {requestData.status === "New" &&  <Button
                    disabled={requestData.status !== "New"}
                    icon="pi pi-trash"
                    className="p-button-rounded p-button-danger"
                    aria-label="Delete"
                    onClick={() => {
                      setConsumptionMaterials((prev:any)=>prev.filter((item: any) => !(item.id === rowData.id && item.costCenter === rowData.costCenter && item.location === rowData.location)));
                      //   setRequestsData(rowData);
                      //   setDelDia(true);
                    }}
                  />}
                </React.Fragment>
              )}
            />
          </DataTable>
        </div>
      </div>
    </div>
  );
};

export default ConsumptionMaterialsTable;
