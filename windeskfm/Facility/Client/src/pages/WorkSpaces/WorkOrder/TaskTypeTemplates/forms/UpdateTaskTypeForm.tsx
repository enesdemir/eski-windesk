import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import { SignumPickList } from "../../../../../components/SignumComponents/SignumPickList";
import { useTaskTypesDataQuery } from "../../../../../graphql/queries/workorder/taskType.queries.general.hooks";
import { useAppSelector } from "../../../../../app/hook";
import { useUpdateTaskTypePropertiesMutation } from "../../../../../graphql/mutations/workorder/taskTypeProperties.mutation.hooks";
import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";

interface Params {
  selectedNodeId: string;
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  source: any;
  setSource: any;
  getAllTaskTypes: any;
}

const UpdateTaskTypeForm = ({ selectedNodeId, editDia, setEditDia, source, setSource, getAllTaskTypes }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [target, setTarget] = useState<any>([]);
  const language = useAppSelector((state) => state.language.language);
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);

  const {
    data: taskTypeGeneralData,
    loading: taskTypeGeneralLoading,
    error: taskTypeGeneralError,
    refetch: taskTypeGeneralRefetch,
  } = useTaskTypesDataQuery({
    variables: {
      where: {
        language: language,
        id: Number(selectedNodeId),
      },
      childsWhere2: {
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    if (taskTypeGeneralData) {
      setTarget(taskTypeGeneralData?.taskTypes?.[0]?.childs);
    }
  }, [taskTypeGeneralData]);

  const [updateTaskTypePropertiesMutation, {}] = useUpdateTaskTypePropertiesMutation();

  const onSubmit = () => {
    let taskTempUpdateNode: any = {};

    taskTempUpdateNode = {
      updateTaskTypeProperties: {
        // name: templateName, //TO DO when name update prepare, this will be added
        id: selectedNodeId,
        properties: target.map((item: any) => item.variableName),
      },
    };

    setUpdateLoading(true);
    updateTaskTypePropertiesMutation({ variables: taskTempUpdateNode })
      .then((res) => {
        setUpdateLoading(false);
        setEditDia(false);
        getAllTaskTypes();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Type Updated"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  return (
    <form id="ClientTaskTypeForm">
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">
              {taskTypeGeneralData && taskTypeGeneralData?.taskTypes?.[0]?.name
                ? taskTypeGeneralData?.taskTypes?.[0]?.name
                : " " + "-" + t("Edit Item")}
            </span>
          </div>
        )}
        dialogStyle={{ width: "60vw" }}
        show={editDia}
        setShow={setEditDia}
        handleSubmit={() => {
          onSubmit();
        }}
        onHide={() => {
          setEditDia(false);
        }}
        submitButtonDisabled={target?.length === 0}
        submitButtonLoading={updateLoading}
      >
        <div className="card">
          <SignumPickList
            source={source}
            setSource={setSource}
            target={target}
            setTarget={setTarget}
            sourceTitle={t("Available Properties")}
            targetTitle={t("Selected Properties")}
            loading={taskTypeGeneralLoading}
          />
          {/* //TO DO when name update prepare, this will be added */}
          {/* <div className="grid">
            <div className="col-4 col-offset-6 pl-0">
              <InputText
                defaultValue={taskTypeGeneralData?.taskTypes[0].name || ""}
                style={{ width: "100%" }}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={t("Task Type Template Name")}
              />
            </div>
          </div> */}{" "}
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default UpdateTaskTypeForm;
