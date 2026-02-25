import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import env from "@env";

import { useAppSelector } from "../../../../../app/hook";
import useToast from "../../../../../hooks/useToast";
import CreateFaultTaskForm from "./FaultTask/CreateFaultTaskForm";
import CreateIssueTaskForm from "./IssueTask/CreateIssueTaskForm";
import AdditionalServiceForm from "./AdditionalService/AdditionalServiceForm";

interface Params {
  showTaskTypeForm: boolean;
  setShowTaskTypeForm: React.Dispatch<React.SetStateAction<boolean>>;
  isMyWork?: boolean;
  handleRefreshTaskLists?: () => void;
}

const TaskTypeForm = ({ showTaskTypeForm, setShowTaskTypeForm, isMyWork, handleRefreshTaskLists }: Params) => {
  const [selectedTaskType, setSelectedTaskType] = useState<any>(null);
  const { t } = useTranslation(["common"]);

  const [showFaultTaskForm, setShowFaultTaskForm] = useState(false);
  const [showIssueTaskForm, setShowIssueTaskForm] = useState(false);
  const [showAdditionalServiceForm, setShowAdditionalServiceForm] = useState(false);

  const taskTypes = [
    { name: t("Fault"), code: "Fault001" },
    //  { name: t("Issue"), code: "Issue001" }, //note uncomment for create issue task (do not forget to comment before push your changes)
    { name: t("Additional Service"), code: "AdditionalSupport001" },
  ];

  // let taskTypes: any = [];

  // env.VITE_IS_DEVELOPMENT === "development"
  //   ? (taskTypes = [
  //       { name: t("Fault"), code: "Fault001" },
  //       { name: t("Issue"), code: "Issue001" },
  //       { name: t("Additional Service"), code: "AdditionalSupport001" },
  //     ])
  //   : (taskTypes = [
  //       { name: t("Fault"), code: "Fault001" },
  //       { name: t("Issue"), code: "Issue001" },
  //     ]);
  return (
    <>
      <Dialog
        header={t("Task Type")}
        visible={showTaskTypeForm}
        style={{ width: "20vw" }}
        onHide={() => {
          setShowTaskTypeForm(false);
        }}
      >
        <Dropdown
          id="taskTypeID"
          value={selectedTaskType}
          options={taskTypes}
          optionLabel="name"
          optionValue="code"
          onChange={(e) => {
            setSelectedTaskType(e.value);
            e.value === "Fault001" && setShowFaultTaskForm(true);
            e.value === "Issue001" && setShowIssueTaskForm(true);
            e.value === "AdditionalSupport001" && setShowAdditionalServiceForm(true);
            // e.value && setShowTaskTypeForm(false);
          }}
          filter
          placeholder={t("Select")}
          style={{ width: "100%" }}
        />
      </Dialog>

      {showFaultTaskForm && (
        <CreateFaultTaskForm
          showFaultTaskForm={showFaultTaskForm}
          setShowFaultTaskForm={setShowFaultTaskForm}
          selectedTaskType={selectedTaskType}
          setSelectedTaskType={setSelectedTaskType}
          setShowTaskTypeForm={setShowTaskTypeForm}
          isMyWork={isMyWork}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {showIssueTaskForm && (
        <CreateIssueTaskForm
          showIssueTaskForm={showIssueTaskForm}
          setShowIssueTaskForm={setShowIssueTaskForm}
          selectedTaskType={selectedTaskType}
          setSelectedTaskType={setSelectedTaskType}
          setShowTaskTypeForm={setShowTaskTypeForm}
          isMyWork={isMyWork}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {showAdditionalServiceForm && (
        <AdditionalServiceForm
          showAdditionalServiceForm={showAdditionalServiceForm}
          setShowAdditionalServiceForm={setShowAdditionalServiceForm}
          selectedTaskType={selectedTaskType}
          setSelectedTaskType={setSelectedTaskType}
          setShowTaskTypeForm={setShowTaskTypeForm}
          isMyWork={isMyWork}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
    </>
  );
};

export default TaskTypeForm;
