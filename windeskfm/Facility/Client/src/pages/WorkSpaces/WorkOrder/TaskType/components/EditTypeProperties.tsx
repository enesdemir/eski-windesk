import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Toolbar } from "primereact/toolbar";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

let tempData = [
  {
    name: "Name",
    variableName: "name",
    isActive: true,
  },
  {
    name: "Description",
    variableName: "description",
    isActive: true,
  },
  {
    name: "Tag",
    variableName: "tag",
    isActive: true,
  },
  {
    name: "Class Type",
    variableName: "classType",
    isActive: true,
  },
];

interface Params {
  selectedNodeData: any;
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  addDia: boolean;
  editDia: boolean;
  getTaskTree: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  taskData: any;
  setShowTypePropertiesEdit: React.Dispatch<React.SetStateAction<boolean>>;
}

const EditTypeProperties = ({
  selectedNodeData,
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  addDia,
  editDia,
  getTaskTree,
  setAddDia,
  setEditDia,
  taskData,
  setShowTypePropertiesEdit,
}: Params) => {
  const [newData, setNewData] = useState<any>(tempData);
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>(editDia === true ? selectedNodeData : "");

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
  });

  const {
    // register,
    // handleSubmit,
    // watch,
    // reset,
    // setValue,
    // formState: { errors },
    // control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowTypePropertiesEdit(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => console.log(newData)} autoFocus />
      </div>
    );
  };

  const isActiveTemplate = (rowData: any) => {
    return (
      <div>
        <Checkbox
          inputId="binary"
          checked={rowData.isActive}
          onChange={(e) => {
            rowData.isActive = e.checked;
            setNewData((prev: any) => {
              return prev.map((item: any) => {
                if (item.variableName === rowData.variableName) {
                  return rowData;
                } else {
                  return item;
                }
              });
            });
          }}
        />
      </div>
    );
  };

  return (
    <div>
      <div className="card" style={{ height: "75vh" }}>
        <Toolbar className="mb-4" right={renderFooterEdit}></Toolbar>
        <DataTable value={newData} scrollable scrollHeight="flex">
          <Column field="name" header="Name"></Column>
          <Column
            field="isActive"
            header="Is Active"
            body={isActiveTemplate}
            bodyStyle={{ textAlign: "right", overflow: "visible" }}
          ></Column>
        </DataTable>
      </div>
    </div>
  );
};

export default EditTypeProperties;
