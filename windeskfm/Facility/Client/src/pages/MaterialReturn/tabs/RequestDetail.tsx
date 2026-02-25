import React, { useEffect, useState } from "react";
import ReturnService from "../../../services/return";
import useToast from "../../../hooks/useToast";
import RequestEdit from "../components/RequestEdit";
import Query from "../components/Query";
import QueryMaterialsTable from "../components/QueryMaterialsTable";
import { useTranslation } from "react-i18next";
import ReturnMaterialsTable from "../components/ReturnMaterialsTable";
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
    returnReason: "",
    description: "",
    status: "",
    documentNo: "",
  });
  const [queryMaterials, setQueryMaterials] = useState<any[]>([]);
  const [returnMaterials, setReturnMaterials] = useState<any[]>([]);
  const getRequest = () => {
    ReturnService.getRequest(requestId)
      .then((response) => {
        console.log("response", response);

        setRequestData(response.data);
        setReturnMaterials(response.data.children);
      })
      .catch((err) => {
        console.log("error", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };
  useEffect(() => {
    getRequest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = (callback = () => {}) => {
    setSaveLoading(true);
    console.log("ReturnMaterials", returnMaterials);
    ReturnService.materialProcess(requestId, {
      createMaterialArr: returnMaterials.map((item) => ({ ...item })),
    })
      .then((res) => {
        console.log("res", res);
        getRequest();
        setSaveLoading(false);
      })
      .catch((err) => {
        console.log("error", err);
        setSaveLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });

    callback();
  };
  const handleSend = () => {
    setSendLoading(true);
    handleSave(() => {});
  };
  return (
    <React.Fragment>
      <RequestEdit requestData={requestData} getRequest={getRequest} requestId={requestId} />
      <Query requestData={requestData} setQueryMaterials={setQueryMaterials} />
      <QueryMaterialsTable
        queryMaterials={queryMaterials}
        requestData={requestData}
        setReturnMaterials={setReturnMaterials}
        returnMaterials={returnMaterials}
      />
      <ReturnMaterialsTable
        returnMaterials={returnMaterials}
        setReturnMaterials={setReturnMaterials}
        requestData={requestData}
      />
      <Toolbar
        right={
          <React.Fragment>
            <Button loading={saveLoading} onClick={() => handleSave()} label={t("Save")} disabled={requestData.status !== "New"}></Button>
            <Button className="ml-3" onClick={handleSend} loading={sendLoading} label={t("Send to SAP")} disabled={requestData.status !== "New"}></Button>
          </React.Fragment>
        }
      />

      
    </React.Fragment>
  );
};

export default RequestTable;
