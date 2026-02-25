import { Button } from "primereact/button";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";
import "../../../styles/ActionsBar.css";
import { useSearchParams } from "react-router-dom";
import { TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  handleRefreshTaskLists?: (relatedTask?: any, tabName?: TabType) => void;
}

export const OurFaultActionsBar = ({
  task,
  setTabLabelActiveIndex,
  handleCloseTaskTab,
  fromHelpDesk,
  handleRefreshTaskLists,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [selectedStateId, setSelectedStateId] = useState("");
  const [assignButtonDisabled, setAssignButtonDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const closeDialog = () => {
    setSearchParams({});
  };
  useEffect(() => {
    let workSpaceId = task?.workspace?.id?.toString();
    let taskId = task?.id?.toString();
    setAssignButtonDisabled(true);
    TaskService.findTaskCurrentState(workSpaceId, taskId)
      .then((res) => {
        setSelectedStateId(res.data?.currentState?.id);
        setAssignButtonDisabled(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, []);
  console.log(" ***************************************************** our", task);
  const assignToTask = async () => {
    let params = {
      label: ["Task"],
      identifier: task?.id?.toString(), // Task id
      identifier_target: selectedStateId?.toString(), // State id
    };

    setLoading(true);
    await TaskService.assignToTask(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Assigned"),
          life: 3000,
        });
        //go to the related tab (my works tab)
        if (res?.data === "my") {
          handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
        }
        if (res?.data === "our") {
          handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.OurWorks);
        }
        if (res?.data === "Pending") {
          handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.ApproveWorkOrders);
        }
        // Remove the search param 'dialog'
        if (searchParams.get("dialog")) {
          closeDialog();
          console.log("closeDialog");
        }
        setLoading(false);
        handleCloseTaskTab();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  return (
    <div>
      <div>
        <Button
          label={t("Assign To Me")}
          className="p-button-primary font-bold w-11 mt-3"
          icon="pi pi-caret-right"
          iconPos="right"
          onClick={() => assignToTask()}
          loading={loading}
          // disabled={assignButtonDisabled || fromHelpDesk}
          disabled={assignButtonDisabled}
        ></Button>
      </div>
      <div className="actions-bar-list">
        <ul>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents first">
                <span></span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Assign to Another User")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Effort")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Material")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Material Request")}</span>
              </div>
            </div>
          </li>
          {/* <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Component Status")}</span>
              </div>
            </div>
          </li> */}

          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Add Document")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Add Note")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Create PDF")}</span>
              </div>
            </div>
          </li>
          <li>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents last">
                <span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
};
