import { Button } from "primereact/button";
import { DataView } from "primereact/dataview";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog } from "../../../../../components/SignumComponents";
import useToast from "../../../../../hooks/useToast";
import WorkflowService from "../../../../../services/workflow";
import { WorkflowStateAddForm } from "../forms/WorkflowStateAddForm";

interface States {
  id: Number;
  name: string;
  isActive: boolean;
  isDeleted: boolean;
  canDelete: boolean;
}
interface Params {
  statusType: string;
  tableData: any;
  workspaceId: any;
  workflowId: any;
  mainStateId: any;
  mainStateLabel?: string; 
  setTableData: React.Dispatch<React.SetStateAction<any>>;
  getStates: () => void;
}

export const WorkflowStateDataView = ({
  statusType,
  tableData,
  workspaceId,
  workflowId,
  mainStateId,
  mainStateLabel,
  setTableData,
  getStates,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [stateAddDia, setStateAddDia] = useState(false);
  const [stateEditDia, setStateEditDia] = useState(false);
  const [selectedState, setSelectedState] = useState<any>();
  const [delDia, setDelDia] = useState(false);
  const [loading, setLoading] = useState(false);

  const deleteState = () => {
    setLoading(true);
    WorkflowService.deleteState(workspaceId.toString(), workflowId.toString(), selectedState?.id.toString())
      .then((res) => {
        getStates();
        setDelDia(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("State")} "` + selectedState?.name + `" ${t("Deleted Successfully")}`,
          life: 3000,
        });

        setLoading(false);
      })
      .catch((error) => {
        console.log("error", error);

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const header = () => {
    return (
      <div className="p-grid p-nogutter">
        <div className="p-col-6" style={{ textAlign: "left" }}>
          {statusType}
        </div>
      </div>
    );
  };

  const footer = () => {
    return (
      <Button
        icon="pi pi-plus"
        className="p-button-rounded p-button-success mr-2 "
        onClick={() => {
          setStateAddDia(true);
        }}
        title={"Add New State"}
      />
    );
  };

  const handleEdit = (state: any) => {
    setStateEditDia(true);
    setSelectedState(state);
  };

  const itemTemplate = (state: States) => {
    return (
      <div className="col-12" style={{ marginTop: "4%" }}>
        <div className="grid mx-auto">
          <div className="flex align-items-center flex-wrap card-container green-container col-6 ">
            <p>{state.name}</p>
          </div>

          <div className="flex align-items-center flex-wrap card-container green-container col-6">
            <Button
              label={t("Edit")}
              className="p-button-text p-button-info"
              onClick={() => {
                handleEdit(state);
              }}
              title={t("Edit")}
            />

            <Button
              label={t("Delete")}
              className="p-button-text p-button-danger"
              onClick={() => {
                setSelectedState(state);

                setDelDia(true);
              }}
              title={t("Edit")}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="card" style={{ height: "100%", margin: "3%" }}>
      <DataView
        value={tableData}
        itemTemplate={itemTemplate}
        layout={undefined}
        header={header()}
        footer={footer()}
        emptyMessage={t("No Data Found")}
      />

      <WorkflowStateAddForm
        stateAddDia={stateAddDia}
        setStateAddDia={setStateAddDia}
        stateEditDia={stateEditDia}
        setStateEditDia={setStateEditDia}
        workspaceId={workspaceId}
        workflowId={workflowId}
        mainStateId={mainStateId}
        setTableData={setTableData}
        getStates={getStates}
        selectedState={selectedState}
        mainStateLabel = {mainStateLabel}
      />

      {/* {selectedState && ( */}
      <SignumDeleteDialog
        delDia={delDia}
        setDelDia={setDelDia}
        handleDeleteItem={deleteState}
        itemName={selectedState?.name}
        loading={loading}
        setLoading={setLoading}
      />
      {/* )} */}
    </div>
  );
};
