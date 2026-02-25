import React, { useEffect } from "react";
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import TypeService from "../../../services/types";

interface Params {
  typeId: string;
}

const IntegrationInformation = ({ typeId }: Params) => {
  const [type, setType] = React.useState<any>(null);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getType = () => {
    TypeService.getExternalNodeById(typeId)
      .then((response) => {
        console.log(response);
        const dataType = Object.keys(response.data.properties).map(
          (key, index) => ({ key, value: response.data.properties[key] }),
        );
        setType(dataType);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    getType();
  }, [typeId]);

  return (
    <div>
      {type && <DataTable value={type} responsiveLayout="scroll">
        <Column field="key" header="" style={{fontWeight:"bold"}}></Column>
        <Column field="value" header=""></Column>
      </DataTable>}
    </div>
  );
};

export default IntegrationInformation;
