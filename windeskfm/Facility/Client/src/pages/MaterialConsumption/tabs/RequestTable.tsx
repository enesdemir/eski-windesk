import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import ConsumptionService from "../../../services/consumption";
import RequestCreateDialog from "../dialogs/RequestCreateDialog";

interface Params {
  setActiveIndex: (index: number) => void;
  setRequestId: (id: string) => void;
}

const RequestTable = ({ setActiveIndex, setRequestId }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [showRequestForm, setShowRequestForm] = useState<boolean>(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [requestsData, setRequestsData] = useState<any>(null);
  const [delDia, setDelDia] = useState<boolean>(false);

  useEffect(() => {
    getRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const getRequests = () => {
    ConsumptionService.getHeaders()
      .then((res) => {
        console.log(res);

        setRequests(res.data.children);
      })
      .catch((err) => {
        console.log(err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Error"),
        });
      });
  };
  const deleteRequest = () => {
    console.log(requestsData);
    ConsumptionService.deleteHeader(requestsData.id)
      .then((res) => {
        console.log(res);
        setRequests(requests.filter((item) => item.id !== requestsData.id));
        setDelDia(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request Deleted"),
        });
      })
      .catch((err) => {
        console.log(err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Error"),
        });
      });
  };
  return (
    <div className="grid crud-demo">
      <RequestCreateDialog
        showRequestForm={showRequestForm}
        setShowRequestForm={setShowRequestForm}
        getRequests={getRequests}
      />
      <div className="col-12">
        <SignumToolbar
          addTitle={t("Add New Request")}
          handleAdd={() => {
            //   setActiveIndex(1);
            setShowRequestForm(true);
          }}
        />
      </div>
      <div className="card col-12">
        <DataTable
          value={requests}
          responsiveLayout="scroll"
          header={t("Requests")}
          emptyMessage={t("Materials Not Found")}
        >
          <Column field="consumptionReason" header={t("Consumption Reason")}></Column>
          <Column field="workOrderNo" header={t("Work Order No")}></Column>
          <Column field="status" header={t("Status")}></Column>
          <Column
            body={(rowData) => (
              <React.Fragment>
                <Button
                  icon="pi pi-chevron-right"
                  className="p-button-rounded p-button-success mr-2"
                  aria-label="Go Request Tab"
                  onClick={() => {
                    setRequestId(rowData.id);
                    setActiveIndex(1);
                  }}
                />
                <Button
                  disabled={rowData.status !== "New"}
                  icon="pi pi-trash"
                  className="p-button-rounded p-button-danger"
                  aria-label="Delete"
                  onClick={() => {
                    setRequestsData(rowData);
                    setDelDia(true);
                  }}
                />
              </React.Fragment>
            )}
          />
        </DataTable>
      </div>
      {requestsData && <SignumDeleteDialog delDia={delDia} setDelDia={setDelDia} handleDeleteItem={deleteRequest} />}
    </div>
  );
};

export default RequestTable;
