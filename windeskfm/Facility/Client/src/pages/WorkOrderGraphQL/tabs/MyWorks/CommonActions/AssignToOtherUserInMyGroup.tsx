import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";
import "../../../styles/Detail.css";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import { UserOption } from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import { useAppSelector } from "@/app/hook";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
 
interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  handleCloseTaskTab: () => void;
}

export const AssignToOtherUserInMyGroup = ({ show, setShow, task, setTabLabelActiveIndex, handleCloseTaskTab }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserOption | null>(null);
  const auth = useAppSelector((state: any) => state.auth);

  const selectedUserGroupId = task?.currentState?.selectedUserGroupId;
  const currentUserID = useAppSelector((state) => state.auth.auth.id);

  const onSubmit = () => {
    setLoading(true);
    if (!selectedUser) return; // ekstra güvenlik
    let params = {
      label: ["Task"],
      identifier: task?.id?.toString(), // Task id
      identifier_target: task?.currentState?.id?.toString(), // State id
      identifier_other: selectedUser.referenceId,
    };

     if (task?.hasAssignedToUser) {
      
       if (task?.assignedUser?.referenceId == auth?.auth?.id) {
        TaskService.assignToTask(params)   
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Assigned"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
        handleCloseTaskTab();
        if (task?.taskType === TaskType.Issue) {
          setTabLabelActiveIndex(2);
        } else {
          setTabLabelActiveIndex(1);
        }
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
 
      }
      else {
        TaskService.assignOtherUserTaskStateOnADifferentUserByAGroupUser(params)   
       .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Assigned"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
        setTabLabelActiveIndex(2);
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

      }
     }
     else {
      TaskService.assignToTask(params)   
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Assigned"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
        setTabLabelActiveIndex(2);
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
     }
     
    
  


  };

  useEffect(() => {
    setSelectedUser(null);
  }, [show])

  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Assign to Another User")}
      dialogStyle={{ width: "30vw" }}
      handleSubmit={onSubmit}
      submitButtonLoading={loading}
      modal={false}
      submitButtonDisabled={!selectedUser || !selectedUserGroupId}
    >
      {loading ? (
        <SignumLoading />
      ) : (
        <>
          <div className="formgrid grid mt-2">
            <div className="field col-12 md:col-12">
              <WorkSpaceGroupUsers
                fieldLabel="User"
                placeholder={t("Select User")}
                selectedGroup={{ id: selectedUserGroupId } as any}
                selectedUser={selectedUser}
                setSelectedUser={setSelectedUser}
                workspace={task?.workspace}
                isDisabled={false}
                className="text-sm font-medium line-height-1"
                required="required"
                currentUser={task?.assignedUser}
              />
            </div>
          </div>
        </>
      )}
    </SignumSlidingDialog>
  );
};
