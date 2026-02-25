import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "../../../../../hooks/useToast";
import { SignumPickList } from "../../../../../components/SignumComponents/SignumPickList";
import { InputText } from "primereact/inputtext";
import TaskTypeService from "../../../../../services/taskTypes";
import { SignumGeneralDialog } from "@/components/SignumComponents";

interface Params {
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setTemplateName: any;
  templateName: string;
  target: any;
  getAllTaskTypes: any;
  setTarget: any;
  setSource: any;
  source: any;
}

const UpdateTaskTypeForm = ({
  addDia,
  setAddDia,
  setTemplateName,
  templateName,
  target,
  getAllTaskTypes,
  setTarget,
  setSource,
  source,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [createLoading, setCreateLoading] = useState<boolean>(false);

  const saveSelectedProperties = () => {
    let taskTempNode: any = {};

    taskTempNode = {
      name: templateName,
      propertyIds: target,
    };
    setCreateLoading(true);
    TaskTypeService.create(taskTempNode)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Type Template Created"),
          life: 3000,
        });
        // setTaskTypeCreateLoading(false);
        getAllTaskTypes();
        setTemplateName("");
        setTarget("");
        setAddDia(false);
        setCreateLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  return (
    <form id="ClientTaskTypeForm">
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">{t("Add Item")}</span>
          </div>
        )}
        dialogStyle={{ width: "60vw" }}
        show={addDia}
        setShow={setAddDia}
        handleSubmit={() => {
          saveSelectedProperties();
        }}
        onHide={() => {
          setAddDia(false);
        }}
        submitButtonDisabled={target.length === 0 || templateName === ""}
        submitButtonLoading={createLoading}
      >
        <div className="card">
          <div className="grid">
            <div className="col-6" style={{ paddingRight: "8%", paddingBottom: "2rem" }}>
              <InputText
                style={{ width: "100%" }}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={t("Task Type Template Name")}
              />
            </div>
          </div>
          <SignumPickList
            source={source}
            setSource={setSource}
            target={target}
            setTarget={setTarget}
            sourceTitle={t("Available Properties")}
            targetTitle={t("Selected Properties")}
          />
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default UpdateTaskTypeForm;
