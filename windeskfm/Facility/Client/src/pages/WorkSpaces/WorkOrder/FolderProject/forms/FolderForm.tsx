import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { RadioButton } from "primereact/radiobutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import WorkSpaceService from "@/services/workspace";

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
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedNodeType: React.Dispatch<React.SetStateAction<string | undefined>>;
  setContainerType: React.Dispatch<React.SetStateAction<string | undefined>>;
  setShowContainer: React.Dispatch<React.SetStateAction<boolean>>;
  setShowForm: React.Dispatch<React.SetStateAction<boolean>>;
  handleFormSubmit: () => void;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const FolderForm = ({
  selectedNodeType,
  selectedNodeData,
  containerType,
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  addDia,
  editDia,
  setAddDia,
  setEditDia,
  setSelectedNodeType,
  setContainerType,
  setShowContainer,
  setShowForm,
  handleFormSubmit,
  loading,
  setLoading,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>(editDia === true ? selectedNodeData : "");

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    folderType: yup.string().required(t("This field is required")),
    isPublic: yup.boolean().required(t("This field is required")),
  });

  let typeOptions: any = [
    { label: t("Public"), value: true },
    { label: t("Private"), value: false },
  ];

  let folderTypeOptions: any = [
    { name: t("Facility"), value: "Facility" },
    { name: t("Asset"), value: "Asset" },
  ];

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
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  useEffect(() => {
    setTimeout(() => {
      setShowContainer(false);
    }, 100);
  }, [addDia]);

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
        folderType: data?.folderType,
        isPublic: data?.isPublic,
        idLabel: {
          label: [selectedNodeType],
          identifier: selectedNodeId.toString(),
        },
      };
      setLoading(true);
      WorkSpaceService.createFolder(newNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Folder Created"),
            life: 3000,
          });
          setContainerType(undefined);
          handleFormSubmit();
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });

          setContainerType(undefined);
        });

      setAddDia(false);
    } else {
      setLoading(true);
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
        folderType: data?.folderType,
        isPublic: data?.isPublic,
        idLabel: {
          label: [selectedNodeType],
          identifier: selectedNodeId.toString(),
        },
      };

      WorkSpaceService.updateFolder(selectedNodeId, updateNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Folder Updated"),
            life: 3000,
          });
          handleFormSubmit();
          setLoading(false);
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
          icon={"pi pi-check"}
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
          loading={loading}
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
        <Button label={t("Save")} icon={"pi pi-check"} onClick={() => setSubmitted(true)} autoFocus loading={loading} />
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
        }}
      >
        <TabView>
          <TabPanel header={t("Folder")}>
            <div className="grid">
              <div className="col-12">
                <div className="field">
                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Name")}
                    </h5>
                    <InputText
                    className="required"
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
                          placeholder={t("Press Enter to add tag")}
                        />
                      )}
                    />
                    <p style={{ color: "red" }}>{errors.tag?.message}</p>
                  </div>

                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Folder Type")}
                    </h5>
                    <Controller
                      defaultValue={data?.folderType || ""}
                      name="folderType"
                      control={control}
                      render={({ field }) => (
                        <div>
                          <Dropdown
                            className="required"
                            value={field.value}
                            options={folderTypeOptions}
                            optionLabel="name"
                            optionValue="value"
                            onChange={(e: any) => {
                              field.onChange(e.value);
                            }}
                            placeholder={t("Select Folder Type")}
                            style={{ width: "100%" }}
                            showClear
                            emptyMessage={t("No Data Found")}
                          />
                        </div>
                      )}
                    />
                    <p style={{ color: "red" }}>{errors.folderType?.message}</p>
                  </div>

                  <div className="field">
                    <h5 className="required" style={{ marginBottom: "0.5em" }}>
                      {t("Type")}
                    </h5>
                    <Controller
                      control={control}
                      name="isPublic"
                      defaultValue={data?.isPublic || true}
                      render={({ field: { onChange, ...props } }) =>
                        typeOptions.map((option: any, index: any) => (
                          <span key={index}>
                            <RadioButton
                              key={index}
                              {...props}
                              onChange={(e) => onChange(e.value)}
                              value={option.value}
                              checked={props.value === option.value}
                              className={index === 1 ? "ml-6" : ""}
                            />
                            <span className="ml-2">{option.label}</span>
                          </span>
                        ))
                      }
                    />
                    <p style={{ color: "red" }}>{errors.isPublic?.message}</p>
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

export default FolderForm;
