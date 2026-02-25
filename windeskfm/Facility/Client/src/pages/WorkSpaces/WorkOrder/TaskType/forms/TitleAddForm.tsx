import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import FormTreeService from "../../../../../services/formTree";
import WorkSpaceService from "../../../../../services/workspace";

// let typeOptions: any = [
//   { label: "Public", value: true },
//   { label: "Private", value: false }
// ];

interface Params {
  selectedNodeType: string | undefined;
  selectedNodeData: any;
  containerType: string | undefined;
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  addDia: boolean;
  editDia: boolean;
  getFormTree: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedNodeType: React.Dispatch<React.SetStateAction<string | undefined>>;
  setContainerType: React.Dispatch<React.SetStateAction<string | undefined>>;
  setShowContainer: React.Dispatch<React.SetStateAction<boolean>>;
  setShowForm: React.Dispatch<React.SetStateAction<boolean>>;
}

const TitleAddForm = ({
  selectedNodeType,
  selectedNodeData,
  containerType,
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  addDia,
  editDia,
  getFormTree,
  setAddDia,
  setEditDia,
  setSelectedNodeType,
  setContainerType,
  setShowContainer,
  setShowForm,
}: Params) => {
  // const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  // const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>(editDia === true ? selectedNodeData : "");

  const schema = yup.object({
    code: yup.string().required(t("This field is required")).max(20, t("This field accepts max 20 characters")),
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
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
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    setTimeout(() => {
      setShowContainer(false);
    }, 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addDia]);

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let selectedLabel = selectedNodeType?.split("_");
      let newNode: any = {};

      newNode = {
        identifierLabelDto: {
          identifier: selectedNodeId.toString(),
          label: selectedLabel ? [selectedLabel[0]] : [],
        },
        code: data?.code,
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
      };

      FormTreeService.createTitle(newNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Title Created"),
            life: 3000,
          });
          getFormTree();
          setContainerType(undefined);
          setSelectedNodeType(undefined);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setContainerType(undefined);
          setSelectedNodeType(undefined);
        });

      setAddDia(false);
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
        isPublic: data?.isPublic,
        idLabel: {
          label: [selectedNodeType],
          identifier: selectedNodeId.toString(),
        },
      };

      WorkSpaceService.updateProject(selectedNodeId, updateNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Project Updated"),
            life: 3000,
          });
          getFormTree();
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
    }
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            console.log("cancel");

            setShowForm(false);
            setContainerType(undefined);
            setSelectedNodeType(undefined);
            setShowContainer(false);
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            reset({
              name: "",
              description: "",
            });
            setEditDia(false);
            setContainerType(undefined);
            setSelectedNodeType(undefined);
            setShowContainer(false);
            setShowForm(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  // if (editDia && !data) {
  //   return (
  //     <div className="form-spinner">
  //       <ProgressSpinner />
  //     </div>
  //   )
  // }

  return (
    <form>
      <Dialog
        header={editDia ? t("Edit Item") : addDia && t("Add Item")}
        visible={editDia ? editDia : addDia && addDia}
        style={{ width: "30vw" }}
        footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          setContainerType(undefined);
          setSelectedNodeType(undefined);
          setShowContainer(false);
          setShowForm(false);
        }}
      >
        <TabView>
          <TabPanel header={t("Title")}>
            <div className="grid">
              <div className="col-12">
                <div className="field">
                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Code")}
                    </h5>
                    <InputText
                      autoComplete="off"
                      {...register("code")}
                      style={{ width: "100%" }}
                      defaultValue={data?.code || ""}
                    />
                    <p style={{ color: "red" }}>{errors.code?.message}</p>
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

                  <div className="field">
                    <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                    <InputText
                      autoComplete="off"
                      {...register("description")}
                      style={{ width: "100%" }}
                      defaultValue={data?.description || ""}
                    />
                    <p style={{ color: "red" }}>{errors.description?.message}</p>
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
                        />
                      )}
                    />
                    <p style={{ color: "red" }}>{errors.tag?.message}</p>
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default TitleAddForm;
