import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../hooks/useToast";
import WorkSpaceService from "../../../services/workspace";

const tempCategory = [
  { name: "Cleaning Service", code: "WorkSpaceType1" },
  { name: "Software Support Service", code: "WorkSpaceType2" },
];
interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  handleEditData: any;
  workspacesRefetch:any;

}
// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   key: string;
//   name: string;
//   realm: string;
//   tag: string[];
//   formTypeId?: string;
//   _id: {
//     low: string;
//     high: string;
//   };
//   icon?: string;
//   label?: string;
//   labels?: string[]; // for form type
//   parentId?: string;
//   className?: string;
//   email?: string;
// }

const WorkSpaceEditForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  handleEditData,
  workspacesRefetch
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [data, setData] = useState<any>();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
    // reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    handleEditData &&
      Object.keys(handleEditData).forEach(function (key, index) {
        if (key === "category") {
          // let categoryCode = handleEditData["categoryInfo"];

          setValue(key, handleEditData["categoryInfo"]);
        } else {
          setValue(key, handleEditData[key]);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleEditData]);

  const onSubmit = (data: any) => {
    let updateNode: any = {};
    updateNode = {
      name: data?.name,
      nodeType: "ProjectType0",
      category: data?.category,
      tag: data?.tag,
    };

    WorkSpaceService.updateWorkSpace(selectedNodeId, updateNode)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Work Space Updated"),
          life: 3000,
        });
        // upload files
        workspacesRefetch();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    setEditDia(false);
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={handleSubmit(onSubmit)} autoFocus />
      </div>
    );
  };

  if (editDia && !handleEditData) {
    return (
      <div className="form-spinner">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <form>
      <Dialog
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "60vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("General")}>
            <div className="grid">
              <div className="col-8 flex">
                <div className="field">
                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Category")}
                    </h5>
                    <Controller
                      defaultValue={data?.category || ""}
                      name="category"
                      control={control}
                      render={({ field }) => (
                        <div>
                          <Dropdown
                            value={field.value}
                            options={tempCategory}
                            optionLabel="name"
                            optionValue="code"
                            onChange={(e) => {
                              field.onChange(e.value);
                              // setCode(e.value);
                            }}
                            placeholder={t("Select Category")}
                            emptyMessage={t("No Data Found")}

                            // style={{ width: "45%" }}
                          />
                          <Button
                            icon="pi pi-plus"
                            className="p-button-rounded p-button-success ml-4"
                            aria-label="Add"
                          />
                          <span className="ml-2 font-bold">{t("Add Category")}</span>
                        </div>
                      )}
                    />
                    <p style={{ color: "red" }}>{errors.category?.message}</p>
                  </div>

                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Name")}
                    </h5>
                    <InputText
                      autoComplete="off"
                      {...register("name")}
                      style={{ width: "100%" }}
                      defaultValue={data?.name || ""}
                    />
                    <p style={{ color: "red" }}>{errors.name?.message}</p>
                  </div>

                  <div className="field structureChips">
                    <h5 style={{ marginBottom: "0.5em" }}>{t("Tag")}</h5>
                    <Controller
                      defaultValue={data?.tag || []}
                      name="tag"
                      control={control}
                      render={({ field }) => (
                        <Chips
                          value={field.value}
                          onChange={(e) => {
                            field.onChange(e.value);
                          }}
                          style={{ width: "100%" }}
                          placeholder={t("Press Enter to add tag")}
                        />
                      )}
                    />
                    <p style={{ color: "red" }}>{errors.tag?.message}</p>
                  </div>
                </div>
              </div>

              <div className="col-2">
                <Divider layout="vertical"></Divider>
              </div>

              <div className="col-2 flex align-content-end flex-column">
                <Button
                  className="p-button-danger p-button-rounded"
                  label={t("Delete")}
                  onClick={() => console.log("Delete")}
                />

                <Button
                  className="p-button-secondary p-button-rounded mt-2"
                  label={t("Deactivate")}
                  onClick={() => console.log("Deactivate")}
                />

                <Button
                  className="p-button-info p-button-rounded mt-2"
                  label={t("Archive")}
                  onClick={() => console.log("Archive")}
                />
              </div>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default WorkSpaceEditForm;
