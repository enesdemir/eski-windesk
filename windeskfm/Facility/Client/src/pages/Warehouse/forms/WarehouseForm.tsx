import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { RadioButton } from "primereact/radiobutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import {
  useCreateWareHouseMutation,
  useUpdateWareHouseMutation,
} from "../../../graphql/mutations/facility/warehouse.muations.hooks";
import useToast from "../../../hooks/useToast";
import UserService from "../../../services/users";
import CustomTaskLocation from "../../WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import FileUploadService from "../../../services/fileUploadFacility";
// import WorkspaceGroupsService from "../../../services/workspaceGroups";

enum VirtualLabel {
  PhysicalWarehouse = "Physical_Warehouse",
  VehicleWarehouse = "Vehicle_Warehouse",
}

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNode: any;
  setSelectedNode: React.Dispatch<React.SetStateAction<any>>;
  editDia: boolean;
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  refetch: any;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[];
  parentId?: string;
  className?: string;
  email?: string;
}

export const WarehouseForm = ({
  submitted,
  setSubmitted,
  selectedNode,
  setSelectedNode,
  editDia,
  addDia,
  setAddDia,
  setEditDia,
  refetch,
}: Params) => {
  const [deleteImageFiles, setDeleteImageFiles] = useState<any[]>([]);
  const [deleteDocumentFiles, setDeleteDocumentFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [fifoLifo, setFifoLifo] = useState<any>("");

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 1000,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  // const [users, setUsers] = useState<any[]>([]);
  const [users, setUsers] = useState<any>([]);

  const [data, setData] = useState<any>();
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [groupsData, setGroupsData] = useState<Node[]>([]);
  const [virtualLabel, setVirtualLabel] = useState<any>("");

  useEffect(() => {
    setData(selectedNode);
  }, [selectedNode]);

  const [
    createWareHouseMutation,
    {
      loading: mutationLoading,
      // error
    },
  ] = useCreateWareHouseMutation({
    variables: {
      createWareHouseInput: {
        width: null,
        wareHouseId: null,
        wareHouseCode: null,
        volume: null,
        type: null,
        tag: null,
        startHour: null,
        name: null,
        length: null,
        height: null,
        fifoLifo: null,
        endHour: null,
        description: null,
        authorizedGroupId: null,
        area: null,
        Location: {
          label: null,
          id: null,
        },
      },
    },
  });

  const [
    updateWareHouseMutation,
    {
      // data: updateData,
      loading: updateLoading,
      // error: updateError
    },
  ] = useUpdateWareHouseMutation({
    variables: {
      updateWareHouseInput: {},
    },
  });
  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    description: yup.string().max(256, t("This field accepts max 256 characters")),
    wareHouseCode: yup
      .string()
      .required(t("This field is required"))
      .max(50, t("This field accepts max 50 characters")),
    type: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    fifoLifo: yup.string().required(t("This field is required")),
    startHour: yup
      .string()
      .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Sample Time Format : 20:30")
      .nullable(true)
      .transform((value, originalValue) => {
        if (originalValue === "") {
          return null;
        }
        return value;
      }),
    endHour: yup
      .string()
      .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Sample Time Format : 20:30")
      .nullable(true)
      .transform((value, originalValue) => {
        if (originalValue === "") {
          return null;
        }
        return value;
      }),
    area: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    volume: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    location: yup.string().when({
      is: (virtualLabel: string) =>
        virtualLabel === VirtualLabel.PhysicalWarehouse || virtualLabel === VirtualLabel.VehicleWarehouse,
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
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
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "Location" && editDia && data) {
          setSelectedSpace({
            id: data[key]?.identity?.low.toString(),
            labels: data[key]?.labels,
          });

          setValue("location", data[key]?.properties?.key);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data, editDia]);

  useEffect(() => {
    if (addDia) {
      reset({
        name: "",
        description: "",
        wareHouseCode: "",
        type: "",
        warehouseOfficer: "",
        warehouseAuthorizedGroup: "",
        area: "",
        volume: "",
        width: "",
        tag: [],
        startHour: "",
        endHour: "",
        fifoLifo: "",
        authorizedGroupId: "",
        Location: {},
      });
      setData({});
      setSelectedNode({});
      setSelectedSpace({
        id: "",
        labels: [],
      });
    }
  }, [addDia]);

  const warehouseTypes = [
    //todo add to the language files
    { label: "Physical_Warehouse", name: t("Physical Warehouse") },
    { label: "Virtual_Warehouse", name: t("Virtual Warehouse") },
    { label: "Vehicle_Warehouse", name: t("Vehicle Warehouse") },
  ];

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      newNode = {
        createWareHouseInput: {
          name: data?.name,
          wareHouseCode: data?.wareHouseCode,
          type: data?.type,
          // authorizedGroupId: selectedGroup, //MULTİPLE GROUP
          authorizedGroupId: data?.warehouseAuthorizedGroup,
          area: data?.area,
          volume: data?.volume,
          description: data?.description,
          tag: data?.tag,
          startHour: data?.startHour,
          endHour: data?.endHour,
          fifoLifo: fifoLifo,
          Location: {
            label: selectedSpace?.labels,
            id: selectedSpace?.id?.toString(),
          },
          // authorizedGroup: selectedGroup, multiple group
        },
      };

      createWareHouseMutation({ variables: newNode })
        .then((res) => {
          if (res) {
            const filesInput = {
              id: res?.data?.createWareHouse?.properties?.id,
              labels: res?.data?.createWareHouse?.labels,
              key: res?.data?.createWareHouse?.properties?.key,
            };
            const formData: any = new FormData();

            if (uploadFiles?.images) {
              for (let i = 0; i < uploadFiles?.images?.length; i++) {
                formData.append("documents", uploadFiles.images[i].file);
                formData.append("imageMains", JSON.stringify({ main: `${uploadFiles.images[i].main}` }));
              }
            }

            if (uploadFiles?.documents) {
              for (let i = 0; i < uploadFiles?.documents?.length; i++) {
                formData.append("documents", uploadFiles.documents[i].file);
                formData.append("imageMains", JSON.stringify({ main: "false" }));
              }
            }

            formData.append("body", JSON.stringify(filesInput));

            if (uploadFiles?.images?.length > 0 || uploadFiles?.documents?.length > 0) {
              FileUploadService.addFiles(formData)
                .then(async (res) => {
                  refetch();
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
            }
          }

          refetch();
          if (res?.errors) {
            throw res.errors;
          }
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Warehouse Created"),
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

      setAddDia(false);
    } else {
      let updateNode: any = {};
      let updateWarehouseInput: any = {};

      updateNode = {
        updateWarehouseInput,
      };

      updateWareHouseMutation({
        variables: {
          updateWareHouseInput: {
            id: selectedNode?.id,
            payload: {
              name: data?.name,
              wareHouseCode: data?.wareHouseCode,
              type: data?.type,
              authorizedGroupId: data?.warehouseAuthorizedGroup,
              area: data?.area,
              volume: data?.volume,
              description: data?.description,
              tag: data?.tag,
              startHour: data?.startHour,
              endHour: data?.endHour,
              fifoLifo: data.fifoLifo,
              Location: {
                label: selectedSpace?.labels,
                id: selectedSpace?.id,
              },
            },
          },
        },
      })
        .then((res) => {
          if (selectedNode) {
            const filesInput = {
              id: selectedNode?.id,
              labels: selectedNode?.labels,
              key: selectedNode?.key,
            };
            const formData: any = new FormData();

            if (uploadFiles?.images) {
              for (let i = 0; i < uploadFiles?.images?.length; i++) {
                formData.append("documents", uploadFiles.images[i].file);
                formData.append("imageMains", JSON.stringify({ main: `${uploadFiles.images[i].main}` }));
              }
            }

            if (uploadFiles?.documents) {
              for (let i = 0; i < uploadFiles?.documents?.length; i++) {
                formData.append("documents", uploadFiles.documents[i].file);
                formData.append("imageMains", JSON.stringify({ main: "false" }));
              }
            }

            formData.append("body", JSON.stringify(filesInput));

            if (uploadFiles?.images?.length > 0 || uploadFiles?.documents?.length > 0) {
              FileUploadService.addFiles(formData)
                .then(async (res) => {
                  console.log(res, "res");
                })
                .catch((err) => {
                  console.log(err, "err");

                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
            }
          }

          let formattedDeleteIdLabel: any = [];
          if (deleteImageFiles.length > 0) {
            deleteImageFiles.map((item: any) => {
              let singleDeleteImageFile = {
                id: item.id.toString(),
                labels: ["Image"],
              };
              formattedDeleteIdLabel.push(singleDeleteImageFile);
            });
          }

          if (deleteDocumentFiles.length > 0) {
            deleteDocumentFiles.map((item: any) => {
              let singleDeleteDocumentFile = {
                id: item.id.toString(),
                labels: ["Document"],
              };
              formattedDeleteIdLabel.push(singleDeleteDocumentFile);
            });
          }

          let mainNodeData: any = [
            {
              id: selectedNode?.id.toString(),
              labels: ["WareHouse"],
            },
          ];

          let fileUploadData = {
            idLabel: formattedDeleteIdLabel,
            mainNode: mainNodeData,
          };

          if (deleteImageFiles.length > 0 || (deleteDocumentFiles.length > 0 && fileUploadData)) {
            FileUploadService.deleteFiles(fileUploadData)
              .then(async (res) => {})
              .catch((err) => {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Error"),
                  detail: err.response ? err.response.data.message : err.message,
                  life: 3000,
                });
              });
          }

          if (res?.errors) {
            throw res.errors;
          }
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Warehouse Updated Successfully"),
            life: 3000,
          });
          refetch();
          setUploadFiles({});
          setDeleteImageFiles([]);
          setDeleteDocumentFiles([]);
          setEditDia(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          loading={mutationLoading ? true : false}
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
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          loading={updateLoading ? true : false}
          autoFocus
        />
      </div>
    );
  };

  const getGroups = () => {
    UserService.findAllGroups({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
    })
      .then((response) => {
        setGroupsData(response.data.groups);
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

  useEffect(() => {
    getGroups();
  }, [lazyParams]);

  let fifoLifoArr: any = [
    { name: "FIFO", key: "0" },
    { name: "LIFO", key: "1" },
  ];

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault(); // Tuşa basımı engelle
    }
  };

  return (
    <form>
      <Dialog
        header={editDia ? t("Edit Item") : addDia ? t("Add Item") : t("Clone Item")}
        visible={editDia || addDia}
        style={{ width: "50vw" }}
        footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          setFifoLifo("");
          setUploadFiles({});
          refetch();
        }}
      >
        <TabView renderActiveOnly={false}>
          {data ? (
            <TabPanel header={t("Form")}>
              <div className="formgrid grid">
                <div className="field col-12 md:col-6">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Warehouse Code")}
                  </h5>
                  <InputText
                    className="required"
                    autoComplete="off"
                    {...register("wareHouseCode")}
                    style={{ width: "100%" }}
                    defaultValue={data?.wareHouseCode || ""}
                  />
                  <p style={{ color: "red" }}>{errors.wareHouseCode?.message}</p>
                </div>

                <div className="field col-12 md:col-6">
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

                <div className="field col-12 md:col-6">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Warehouse Authorized Group")}
                  </h5>

                  {/* <------TO DO YAGMUR ---- Single Select GROUP ------------------> */}
                  <Controller
                    defaultValue={data?.warehouseAuthorizedGroup || ""}
                    name="warehouseAuthorizedGroup"
                    control={control}
                    render={({ field }) => (
                      <Dropdown
                        value={field.value || ""}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        filter
                        options={groupsData}
                        optionLabel="name"
                        optionValue="id"
                        style={{ width: "100%" }}
                        placeholder={t("Select Group")}
                        emptyMessage={t("No Data Found")}
                      />
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.warehouseAuthorizedGroup?.message}</p>
                </div>

                <div className="field col-12 md:col-6">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Warehouse Type")}
                  </h5>
                  <Controller
                    defaultValue={data?.type || ""}
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <Dropdown
                        value={field.value || ""}
                        className="required"
                        onChange={(e) => {
                          field.onChange(e.value);
                          setVirtualLabel(e.value);
                        }}
                        options={warehouseTypes}
                        optionLabel="name"
                        optionValue="label"
                        style={{ width: "100%" }}
                        placeholder={t("Select Warehouse Type")}
                        emptyMessage={t("No Data Found")}
                      />
                    )}
                  />

                  <p style={{ color: "red" }}>{errors.type?.message}</p>
                </div>

                <div
                  className={virtualLabel !== "Virtual_Warehouse" ? "field col-12 md:col-6" : "field col-12 md:col-12"}
                >
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Material Valuation Method")}</h5>
                  <Controller
                    control={control}
                    name="fifoLifo"
                    defaultValue={data?.fifoLifo || ""}
                    render={({ field: { onChange, ...props } }) =>
                      fifoLifoArr.map((option: any, index: any) => (
                        <span key={index}>
                          <RadioButton
                            key={index}
                            {...props}
                            onChange={(e) => {
                              setFifoLifo(e.value);
                              onChange(e.value);
                            }}
                            value={option.name}
                            checked={props.value === option.name}
                          />
                          <span className="ml-2">{option.name}</span>
                        </span>
                      ))
                    }
                  />
                  <p style={{ color: "red" }}>{errors.fifoLifo?.message}</p>
                </div>
                {virtualLabel?.length > 0 && virtualLabel === "Virtual_Warehouse" ? null : (
                  <div className="field col-12 md:col-6">
                    <CustomTaskLocation
                      fieldLabel={t("Location")}
                      name="location"
                      control={control}
                      errors={errors}
                      data={selectedSpace}
                      setSelectedSpace={setSelectedSpace}
                      required="required"
                      onlySpace={true}
                    />
                  </div>
                )}

                <div className="field col-12 md:col-6">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Area")} m2
                  </h5>
                  <InputText
                    keyfilter={"num"}
                    type="number"
                    className="required"
                    min={0}
                    autoComplete="off"
                    {...register("area")}
                    style={{ width: "100%" }}
                    defaultValue={data?.area || 0}
                    placeholder={t("Must be entered in meters")}
                    onKeyDown={handleKeyDown}
                  />
                  <p style={{ color: "red" }}>{errors.area?.message}</p>
                </div>

                <div className="field col-12 md:col-6">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Volume")} m3
                  </h5>
                  <InputText
                    keyfilter={"num"}
                    id="ClientWarehouseFormVolumeInputText"
                    type="number"
                    className="required"
                    min={0}
                    autoComplete="off"
                    {...register("volume")}
                    style={{ width: "100%" }}
                    defaultValue={data?.volume || 0}
                    placeholder={t("Must be entered in meters")}
                    onKeyDown={handleKeyDown}
                  />
                  <p style={{ color: "red" }}>{errors.volume?.message}</p>
                </div>

                <div className="field col-12 md:col-6">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Opening Time")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("startHour")}
                    style={{ width: "100%" }}
                    defaultValue={data?.startHour || ""}
                    placeholder={t("Sample Time Format : 20:30")}
                  />
                  <p style={{ color: "red" }}>{errors.startHour?.message}</p>
                </div>
                <div className="field col-12 md:col-6">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Closing Time")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("endHour")}
                    style={{ width: "100%" }}
                    defaultValue={data?.endHour || ""}
                    placeholder={t("Sample Time Format : 20:30")}
                  />
                  <p style={{ color: "red" }}>{errors.endHour?.message}</p>
                </div>
                <div className="field col-12 md:col-6">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%" }}
                    defaultValue={data?.description || ""}
                  />
                  <p style={{ color: "red" }}>{errors.description?.message}</p>
                </div>

                <div className="field col-12 md:col-6 structureChips">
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
            </TabPanel>
          ) : (
            <ProgressSpinner />
          )}
          <TabPanel header={t("Images")}>
            <Controller
              name="Images"
              // defaultValue={data?.Images || []}
              defaultValue={selectedNode?.Images || []}
              control={control}
              render={({ field }) => (
                <ImageUploadComponent
                  confirmDia={true}
                  label={"images"}
                  value={field.value}
                  onChange={(e: any) => {
                    field.onChange(e);
                  }}
                  deleteFiles={deleteImageFiles}
                  setDeleteFiles={setDeleteImageFiles}
                  uploadFiles={uploadFiles}
                  setUploadFiles={setUploadFiles}
                  deleteToastShow={true}
                />
              )}
            />
          </TabPanel>
          <TabPanel header={t("Documents")}>
            <Controller
              name="Documents"
              defaultValue={selectedNode?.Documents || []}
              control={control}
              render={({ field }) => (
                <DocumentUploadComponent
                  // confirmDia={true}
                  label={"documents"}
                  value={field.value}
                  onChange={(e: any) => {
                    field.onChange(e);
                  }}
                  deleteFiles={deleteDocumentFiles}
                  setDeleteFiles={setDeleteDocumentFiles}
                  uploadFiles={uploadFiles}
                  setUploadFiles={setUploadFiles}
                  typeStatus={false}
                  deleteToastShow={true}
                />
              )}
            />
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};
