import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import TypesService from "../../../services/types";

interface Params {
  setSelectedTypeData: any;
  selectedTypeData: any;
}

export const TypeSelectTable = ({ setSelectedTypeData, selectedTypeData }: Params) => {
  const { t } = useTranslation(["common"]);

  const [typesData, setTypesData] = useState();
  const { toast } = useToast();

  const getType = async () => {
    await TypesService.findAll({ page: 1, limit: 1000, orderBy: "ASC", superSet: "Component" })
      .then((res) => {
        setTypesData(res?.data?.children);
        console.log(res?.data?.children, "res?.data?.children")

      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    getType();
  }, []);

  return (
    <div className="col-12">
      <div className="card">
        <DataTable
          value={typesData}
          tableStyle={{ minWidth: "50rem" }}
          selectionMode={"multiple"}
          selection={selectedTypeData}
          onSelectionChange={(e) => {
            setSelectedTypeData(e?.value);
          }}
          dataKey={selectedTypeData.id}
        >
          <Column selectionMode="multiple" headerStyle={{ width: "3rem" }}></Column>
          <Column field="name" header="Name"></Column>
          <Column field="description" header="Description"></Column>
          <Column field="measurementUnit" header="Measurement Unit"></Column>
          <Column field="createdAt" header="Created At"></Column>
        </DataTable>
      </div>
    </div>
  );
};
