import React, { useEffect, useState } from "react";
import ConsumptionService from "../../../services/consumption";
import useToast from "../../../hooks/useToast";
import RequestEdit from "../components/RequestEdit";
import Query from "../components/Query";
import QueryMaterialsTable from "../components/QueryMaterialsTable";
import { useTranslation } from "react-i18next";
import ConsumptionMaterialsTable from "../components/ConsumptionMaterialsTable";
import { Toolbar } from "primereact/toolbar";
import { Button } from "primereact/button";

interface Params {
  setActiveIndex: (index: number) => void;
  requestId: string;
}

const RequestTable = ({ setActiveIndex, requestId }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const [sendLoading, setSendLoading] = useState<boolean>(false);
  const [requestData, setRequestData] = useState<any>({
    id: "",
    consumptionReason: "",
    workOrderNo: "",
    status: "",
    documentNo: "",
  });
  const [queryMaterials, setQueryMaterials] = useState<any[]>([]);
  const [consumptionMaterials, setConsumptionMaterials] = useState<any[]>([]);
  const getRequest = () => {
    ConsumptionService.getRequest(requestId)
      .then((response) => {
        console.log("response", response);

        setRequestData(response.data);
        setConsumptionMaterials(response.data.children);
      })
      .catch((err) => {
        console.log("error", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  useEffect(() => {
    getRequest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = (callback = () => {}) => {
    setSaveLoading(true);
    console.log("consumptionMaterials", consumptionMaterials);
    ConsumptionService.materialProcess(requestId, {
      createMaterialArr: consumptionMaterials.map((item) => ({ ...item })),
    })
      .then((res) => {
        console.log("res", res);
        getRequest();
        setSaveLoading(false);
        callback();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Save successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        console.log("error", err);
        setSaveLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  const handleSend = () => {
    setSendLoading(true);
    handleSave(() => {
      ConsumptionService.sendToSap(requestId)
        .then((res) => {
          console.log("res", res);
          setSendLoading(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Send to SAP successfully"),
            life: 3000,
          });
          getRequest();
        })
        .catch((err) => {
          console.log("error", err);
          setSendLoading(false);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    });
  };
  return (
    <React.Fragment>
      <RequestEdit requestData={requestData} getRequest={getRequest} requestId={requestId} />
      <Query requestData={requestData} setQueryMaterials={setQueryMaterials} />
      <QueryMaterialsTable
        queryMaterials={queryMaterials}
        requestData={requestData}
        setConsumptionMaterials={setConsumptionMaterials}
        consumptionMaterials={consumptionMaterials}
      />
      <ConsumptionMaterialsTable
        consumptionMaterials={consumptionMaterials}
        setConsumptionMaterials={setConsumptionMaterials}
        requestData={requestData}
      />
      <Toolbar
        right={
          <React.Fragment>
            <Button
              loading={saveLoading}
              onClick={() => handleSave()}
              label={t("Save")}
              disabled={requestData.status !== "New"}
            ></Button>
            <Button
              className="ml-3"
              onClick={handleSend}
              loading={sendLoading}
              label={t("Send to SAP")}
              disabled={requestData.status !== "New"}
            ></Button>
          </React.Fragment>
        }
      />
    </React.Fragment>
  );
};

export default RequestTable;
