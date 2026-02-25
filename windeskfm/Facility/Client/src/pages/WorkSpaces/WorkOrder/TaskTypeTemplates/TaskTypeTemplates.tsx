import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumTableOverlayPanel, SignumToolbar } from "../../../../components/SignumComponents";
import { SignumLoading } from "../../../../components/SignumComponents";
import useToast from "../../../../hooks/useToast";
import TaskTypeService from "../../../../services/taskTypes";
import UpdateTaskTypeForm from "./forms/UpdateTaskTypeForm";
import CreateTaskTypeForm from "./forms/CreateTaskTypeForm";
import { useAppDispatch, useAppSelector } from "@/app/hook";
import { setLanguage } from "@/features/language/languageSlice";

const TaskTypeTemplates = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [templateName, setTemplateName] = useState("");
  const [taskTypes, setTaskTypes] = React.useState<any>([]);
  const [taskTypesLoading, setTaskTypesLoading] = useState(true);

  const [source, setSource] = React.useState<any>([]);
  const [target, setTarget] = useState<any>([]);

  const [showCollapsed, setShowCollapsed] = useState(true);
  const [selectedTaskType, setSelectedTaskType] = useState<any>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [editDia, setEditDia] = useState<boolean>(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [addDia, setAddDia] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);

  useEffect(() => {
    getAllTaskTypes();
    getAllTaskProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getAllTaskTypes = () => {
    setTaskTypesLoading(true);
    TaskTypeService.findAll()
      .then(async (res) => {
        setTaskTypes(res.data);
        setTaskTypesLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  let language = localStorage.getItem("i18nextLng")?.toString();

  useEffect(() => {
    getAllTaskTypes();
  }, [language]);

  const getAllTaskProperties = () => {
    // setTaskPropertiesLoading(true);
    TaskTypeService.findAllTaskTypeProperties()
      .then(async (res) => {
        setSource(res.data);
        // setTaskPropertiesLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const handleEdit = (rowData: any) => {
    setEditDia(true);
    setSelectedNodeId(rowData.id);
  };

  const handleDelete = () => {
    TaskTypeService.remove(selectedTaskType?.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task Type Template Deleted"),
          life: 3000,
        });
        getAllTaskTypes();
        setDelDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        getAllTaskTypes(); //loadLazyData();
      });
  };
  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("Edit"),
        command: () => {
          handleEdit(rowData);
        },
      }, //EDIT HAZIRLANINCA AÇILACAK
      {
        label: t("Delete"),
        command: () => {
          setDelDia(true);
        },
      },
    ];

    return (
      <SignumTableOverlayPanel
        op={op}
        rowData={rowData}
        onClick={() => setSelectedTaskType(rowData)}
        menuItems={items}
      />
    );
  };

  return (
    <>
      <SignumToolbar
        addTitle={t("Add Task Type Template")}
        handleAdd={() => {
          setAddDia(true);
        }}
      />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card">
            <div className="container">
              <div>
                {taskTypesLoading ? (
                  <SignumLoading />
                ) : (
                  <DataTable
                    value={taskTypes}
                    scrollable
                    // scrollHeight="40vh"
                    showGridlines
                    emptyMessage={t("Task Type Not Found")}
                  >
                    <Column field="name" header={t("Task Type Template Name")}></Column>
                    <Column
                      field="Process"
                      body={actionBodyTemplate}
                      bodyStyle={{ textAlign: "center", overflow: "visible" }}
                      exportable={false}
                      style={{ width: "12rem" }}
                    ></Column>
                  </DataTable>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {addDia ? (
        <CreateTaskTypeForm
          addDia={addDia}
          setAddDia={setAddDia}
          setTemplateName={setTemplateName}
          templateName={templateName}
          target={target}
          getAllTaskTypes={getAllTaskTypes}
          setTarget={setTarget}
          setSource={setSource}
          source={source}
        />
      ) : null}

      {editDia ? (
        <UpdateTaskTypeForm
          selectedNodeId={selectedNodeId}
          editDia={editDia}
          setEditDia={setEditDia}
          source={source}
          setSource={setSource}
          getAllTaskTypes={getAllTaskTypes}
        />
      ) : null}
      {delDia ? (
        <SignumDeleteDialog
          delDia={delDia}
          setDelDia={setDelDia}
          handleDeleteItem={handleDelete}
          selectedTaskType={selectedTaskType}
        />
      ) : null}
    </>
  );
};

export default TaskTypeTemplates;
