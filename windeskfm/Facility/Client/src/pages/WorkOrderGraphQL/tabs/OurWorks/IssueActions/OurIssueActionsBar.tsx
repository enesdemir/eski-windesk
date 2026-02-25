import { Button } from "primereact/button";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";
import "../../../styles/ActionsBar.css";
import { useSearchParams } from "react-router-dom";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { AssignToOtherUserInMyGroup } from "../../MyWorks/CommonActions/AssignToOtherUserInMyGroup";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  handleCloseTaskTab: () => void;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType) => void;
}

export const OurIssueActionsBar = ({
  task,
  setTabLabelActiveIndex,
  handleCloseTaskTab,
  handleRefreshTaskLists,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [selectedStateId, setSelectedStateId] = useState("");
  const [assignButtonDisabled, setAssignButtonDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [assignToOtherUserShow, setAssignToOtherUserShow] = useState(false);
  const closeDialog = () => {
    setSearchParams({});
  };
  useEffect(() => {
    let workSpaceId = task?.workspace?.id;
    let taskId = task?.id;

    setAssignButtonDisabled(true);
    TaskService.findTaskCurrentState(workSpaceId, taskId)
      .then((res) => {
        console.log("------------------------------------------------------------------",res.data?.currentState)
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

  const assignToTask = () => {
    let params = {
      label: ["Task"],
      identifier: task?.id?.toString(), // Task id
      identifier_target: selectedStateId?.toString(), // State id
    };
    setLoading(true);
    TaskService.assignToTask(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Assigned"),
          life: 3000,
        });

        //go to the related tab (my works tab)
        if (res?.data === "my") {
          setTabLabelActiveIndex(0);
          handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
        }
        if (res?.data === "our") {
          setTabLabelActiveIndex(1);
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
          <li
            onClick={
              // task?.assignedUser?.referenceId !== auth?.auth?.id
              //   ? () => {
              //       console.log("can not");
              //     }
              //   : 
              () => setAssignToOtherUserShow(true)
            }
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Assign to Another User")}</span>
              </div>
            </div>
          </li>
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
              <div className="col list-contents last">
                <span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>

     <AssignToOtherUserInMyGroup
        show={assignToOtherUserShow}
        setShow={setAssignToOtherUserShow}
        task={task}
        setTabLabelActiveIndex={setTabLabelActiveIndex}
        handleCloseTaskTab={handleCloseTaskTab}
      />


    </div>
  );
};
