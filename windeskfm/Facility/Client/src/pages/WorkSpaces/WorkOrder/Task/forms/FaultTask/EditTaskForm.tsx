import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Fieldset } from "primereact/fieldset";
import { FileUpload } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../../../../app/hook";
import CustomUser from "../../../../../../components/CustomUser/CustomUser";
import CustomWorkOrderClassification from "../../../../../../components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomWorkOrderTreeClassification from "../../../../../../components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import useToast from "../../../../../../hooks/useToast";
import { Node } from "../../../../../../interfaces/node";
import ComponentService from "../../../../../../services/components";
import FacilityStructureService from "../../../../../../services/facilitystructure";
import TaskService from "../../../../../../services/tasks";
import WorkOrderClassificationService from "../../../../../../services/workorderclassifications";
import CustomTaskLocation from "../../components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import ComponentPage from "../../components/FormMaterials/Components/ComponentPage";
import CustomRelatedTaskTemplate from "../CustomRelatedTaskTemplate/CustomRelatedTaskTemplate";

interface Params {
  selectedNodeLabel: string[];
  selectedNodeData: any;
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  addDia: boolean;
  editDia: boolean;
  getTaskTree: () => void;
  rollBack: any;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedNodeLabel: React.Dispatch<React.SetStateAction<string[]>>;
  taskData: any;
  showTaskInformation: boolean;
  setShowTaskInformation: React.Dispatch<React.SetStateAction<boolean>>;
  workSpaceId: string;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const EditTaskForm = ({
  selectedNodeLabel,
  selectedNodeData,
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  addDia,
  editDia,
  getTaskTree,
  rollBack,
  setAddDia,
  setEditDia,
  setSelectedNodeLabel,
  taskData,
  showTaskInformation,
  setShowTaskInformation,
  workSpaceId,
  loading,
  setLoading,
}: Params) => {
  // const auth = useAppSelector((state) => state.auth);
  // const [realm, setRealm] = useState(auth.auth.realm);
  // const [taskName, setTaskName] = useState(selectedNodeData.name);
  // const [codeClassType, setCodeClassType] = useState("");
  // const [codeExecutionType, setCodeExecutionType] = useState("");
  // const [codePriority, setCodePriority] = useState("");
  // const [codeChangeReason, setCodeChangeReason] = useState("");
  // const [codeChangeRisk, setCodeChangeRisk] = useState("");
  // const [codeChangeType, setCodeChangeType] = useState("");
  // const [codeChannelSource, setCodeChannelSource] = useState("");
  // const [codeImpact, setCodeImpact] = useState("");
  // const [codeInvestigationReason, setCodeInvestigationReason] = useState("");
  // const [codeRequestType, setCodeRequestType] = useState("");
  // const [codeServiceDeskTeam, setCodeServiceDeskTeam] = useState("");
  // const [codeSoftware, setCodeSoftware] = useState("");
  // const [codeHardware, setCodeHardware] = useState("");
  // const [showTypes, setShowTypes] = useState(false);
  // const [selectedWokFlowStateName, setSelectedWokFlowStateName] = useState("Active");
  // const [nextWorkFlowStates, setNextWorkFlowStates] = useState<any[]>([]);
  // const [selectedNextWorkFlowState, setSelectedNextWorkFlowState] = useState();
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [subjectTypeList, setSubjectTypeList] = useState<any[]>([]);
  const [selectedSubjectType, setSelectedSubjectType] = useState({ name: "Component", code: "SubjectType1" });
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [oldSelectedComponentId, setOldSelectedComponentId] = useState("");
  const [showComponents, setShowComponents] = useState(false);
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [codeRequestType, setCodeRequestType] = useState("");
  // const [loading, setLoading] = useState(false);
  const [templateType, setTemplateType] = useState("Task");
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const schema = yup.object({
    name: yup
      .string()
      .required(t("This field is required"))
      .min(3, t("This field accepts min 3 characters"))
      .max(50, t("This field accepts max 50 characters")),
    // requestType: yup.string().required(t("This field is required")),
    requestedBy: yup.string().required(t("This field is required")),
    description: yup.string().required(t("This field is required")),
    templatedBy: yup.string().required(t("This field is required")),
    requestedSpaces: yup.string().when({
      is: () => selectedComponent.id === "",
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
  });

  // const methods = useForm({
  //   // mode: "onBlur",
  //   resolver: yupResolver(schema),
  //   defaultValues: {
  //     ...data,
  //   },
  // });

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

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    setLoading(true);
    TaskService.nodeInfo(selectedNodeId)
      .then(async (res) => {
        let tempData = res.data;
        setData(tempData);
        setOldSelectedComponentId(tempData?.requestedComponents?.length > 0 ? tempData?.requestedComponents[0].id : "");
        setTemplateType(tempData?.templatedBy);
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
  };

  useEffect(() => {
    if (selectedComponent.id !== oldSelectedComponentId) {
      let nodeParameters: any = {};
      ComponentService.nodeInfo(selectedComponent.id).then(async (res) => {
        nodeParameters = {
          label: res.data.properties.structure.label,
          identifier: res.data.properties.structure.identifier,
        };
        let tempRequestedSpaces = [
          { id: res.data.properties.structure.identifier, labels: res.data.properties.structure.label },
        ];

        let tempRequestedComponents = [{ id: selectedComponent.id, name: selectedComponent.name }];

        setData({ ...data, requestedSpaces: tempRequestedSpaces, requestedComponents: tempRequestedComponents });
        FacilityStructureService.nodeInfoById(nodeParameters).then((res) => {
          setValue("requestedSpaces", res.data.properties.key);
        });
        setSelectedSpace({ id: res.data.properties.structure.identifier, labels: res.data.properties.structure.label });
      });
    }
  }, [selectedComponent.id]);

  useEffect(() => {
    WorkOrderClassificationService.findSelectedClassification({
      label: ["RequestedSubjectType"],
    }).then((res) => {
      let temp = res.data.root.children[0].children.map((child: Node) => ({
        code: child.code,
        name: child.name,
      }));
      setSubjectTypeList(temp.reverse());
    });
  }, []);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    getNodeInfoForUpdate(selectedNodeId);
  }, [selectedNodeId]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "requestedComponents") {
          ComponentService.nodeInfo(data[key][0].id).then(async (res) => {
            setSelectedComponent({
              id: res.data.properties.id,
              name: res.data.properties.name,
            });
          });
        } else if (key === "requestedSpaces") {
          let nodeParameters: any = {};
          nodeParameters = {
            label: data[key][0].label,
            identifier: data[key][0].id,
          };

          FacilityStructureService.nodeInfoById(nodeParameters).then((res) => {
            setValue(key, res.data.properties.key);
          });
          setSelectedSpace(data[key][0]);
        } else if (key === "requestedSubjectType") {
          setSelectedSubjectType({
            name: "",
            code: data[key],
          });
          setValue(key, data[key]);
        } else if (key === "dueDate") {
          setValue("dueDate", new Date(data[key]));
        } else if (key === "appointmentDate") {
          setValue("appointmentDate", new Date(data[key]));
        } else if (key === "requestedBy") {
          let tempUserId;
          if (data[key].length > 0) {
            tempUserId = data[key].map((item: any) => {
              return item;
            });
          }
          setValue(key, tempUserId[0].id);
        } else if (key === "requestType") {
          WorkOrderClassificationService.findClassificationByCode(data[key]).then((res) => {
            setValue(key, res.data.properties.key);
          });
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  const onSubmit = async (data: any) => {
    let updatedNode: any = {};
    let updatedNodeArray: any = [];

    for (let [key, value] of Object.entries(data)) {
      if (key === "requestedBy" || key === "templatedBy") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: [value],
        };
      } else if (key === "requestedComponents") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: [selectedComponent.id],
        };
      } else if (key === "requestedSpaces") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: [selectedSpace],
        };
      } else if (key === "requestedSubjectType") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: selectedSubjectType.code,
        };
      } else if (key === "appointmentDate") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: moment(new Date(value as string)).toISOString(true),
        };
      } else if (key === "dueDate") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: moment(value as string).format("YYYY-MM-DD HH:mm:ss"),
        };
      } else if (key === "requestType") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: codeRequestType,
        };
      } else if (key === "depended_on") {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: [(value as any[])[0].id.toString()],
        };
      } else {
        updatedNode = {
          label: ["Task"],
          identifier: selectedNodeId.toString(),
          variableName: key,
          value: value,
        };
      }
      updatedNodeArray.push(updatedNode);
    }

    setLoading(true);
    await TaskService.updateTask(updatedNodeArray)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task updated successfully"),
          life: 3000,
        });
        rollBack(selectedNodeId, selectedNodeKey);
        setEditDia(false);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        rollBack(selectedNodeId, selectedNodeKey);
        setEditDia(false);
        setLoading(false);
      });
  };

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      handleSubmit(onSubmit)();
    }
  }

  // const renderFooterEdit = () => {
  //   return (
  //     <div>
  //       <Button
  //         label={t("Cancel")}
  //         icon="pi pi-times"
  //         onClick={() => {
  //           setShowTaskInformation(false);
  //         }}
  //         className="p-button-text"
  //       />
  //       <Button
  //         label={t("Save")}
  //         icon="pi pi-check"
  //         onClick={() => {
  //           handleSubmit(onSubmit)();
  //         }}
  //         autoFocus
  //       />
  //     </div>
  //   );
  // };

  return (
    <form>
      {/* <Dialog
        header={taskName}
        visible={showTaskInformation}
        position={"right"}
        modal
        style={{ width: "60vw", height: "100vh" }}
        onHide={() => {
          setShowTaskInformation(false);
        }}
        draggable={false}
        resizable={false}
        blockScroll={true}
        footer={renderFooterEdit}
      > */}
      
      <TabView>
        <TabPanel header={t("Form")}>
          {loading === false ? (
            <div className="formgrid grid">
              <div className="field col-12 md:col-8">
                <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Summary2")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                  onKeyDown={handleKeyDown}
                />
                <p style={{ color: "red" }}>{errors.name?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <CustomUser
                  fieldLabel="Requested By"
                  name="requestedBy"
                  placeholder={t("Select Requested By")}
                  control={control}
                  errors={errors}
                  data={data?.requestedBy}
                  isDisabled={false}
                  className="required text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4">
                <CustomRelatedTaskTemplate
                  fieldLabel="Type"
                  name="templatedBy"
                  placeholder={t("Select Type")}
                  control={control}
                  errors={errors}
                  workSpaceId={workSpaceId}
                  className="required text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Component")}
                </h5>
                <div className="p-inputgroup">
                  <span className="p-input-icon-right" style={{ width: "100%" }}>
                    <i
                      className="pi pi-times"
                      onClick={() => {
                        setSelectedComponent({
                          id: "",
                          name: "",
                        });
                        setSelectedSpace({
                          id: "",
                          labels: [],
                        });
                        setValue("requestedSpaces", "");
                      }}
                    />
                    <InputText
                      {...register("requestedComponents")}
                      style={{ width: "100%" }}
                      value={selectedComponent?.name}
                      onKeyDown={handleKeyDown}
                    />
                  </span>
                  <Button
                    icon="pi pi-search"
                    className="p-button"
                    onClick={(event) => {
                      event?.preventDefault();
                      setShowComponents(true);
                    }}
                  />
                </div>
                <p style={{ color: "red" }}>{errors.requestedComponents?.message}</p>
              </div>
              <div className="field col-12 md:col-4">
                <CustomTaskLocation
                  fieldLabel={t("Location")}
                  name="requestedSpaces"
                  control={control}
                  errors={errors}
                  data={data?.requestedSpaces}
                  setSelectedSpace={setSelectedSpace}
                  className="required text-sm font-medium line-height-1"
                  isEdit
                />
              </div>

              <div className="field col-12 md:col-4">
                <CustomWorkOrderTreeClassification
                  fieldLabel="Request Type"
                  name="requestType"
                  placeholder={t("Select Request Type")}
                  control={control}
                  errors={errors}
                  data={data?.requestType}
                  classificationLabel="RequestType"
                  className="text-sm font-medium line-height-1"
                  setCode={setCodeRequestType}
                />
              </div>

              {/* <div className="field col-12 md:col-4">
                <CustomWorkOrderClassification
                  fieldLabel="Request Type"
                  name="requestType"
                  placeholder={t("Select Request Type")}
                  control={control}
                  errors={errors}
                  data={data?.requestType}
                  classificationLabel="RequestType"
                  className="required text-sm font-medium line-height-1"
                />
              </div> */}

              <div className="field col-12 md:col-4">
                <CustomWorkOrderClassification
                  fieldLabel="Fault Category"
                  name="woCategory"
                  placeholder={t("Select Fault Category")}
                  control={control}
                  errors={errors}
                  classificationLabel="WoCategory"
                  className="text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Appointment Date")}
                </h5>
                <Controller
                  name="appointmentDate"
                  control={control}
                  render={({ field }) => (
                    <Calendar
                      dateFormat="dd/mm/yy"
                      value={field.value}
                      showIcon
                      style={{ width: "100%" }}
                      minDate={today}
                      showTime
                      showButtonBar
                      locale={language}
                      hideOnDateTimeSelect={true}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.appointmentDate?.message}</p>
              </div>

              {/* <div className="field col-12 md:col-4">
                  <CustomRelatedTaskTemplate
                    fieldLabel="Type"
                    name="templatedBy"
                    placeholder={t("Select Type")}
                    control={control}
                    errors={errors}
                    data={data?.templatedBy}
                    workSpaceId={workSpaceId}
                    className="required text-sm font-medium line-height-1"
                  />
                </div> */}

              <div className="field col-8">
                <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Description")}
                </h5>
                <InputTextarea
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }}>{errors.description?.message}</p>
              </div>

              {templateType === "Base001" && (
                <div className="field col-12">
                  <Fieldset className="mb-4" legend={t("Other Fields")} toggleable collapsed={true}>
                    <div className="formgrid grid">
                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Class Type"
                          name="classType"
                          placeholder={t("Select Class Type")}
                          control={control}
                          errors={errors}
                          classificationLabel="TaskClass"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Execution Type"
                          name="taskExecutionType"
                          placeholder={t("Select Execution Type")}
                          control={control}
                          errors={errors}
                          classificationLabel="TaskExecutionType"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                          {t("Start Date")}
                        </h5>
                        <Controller
                          defaultValue={data ? new Date(data?.startDate) : ""}
                          name="startDate"
                          control={control}
                          render={({ field }) => (
                            <Calendar
                              dateFormat="dd/mm/yy"
                              value={new Date(field.value)}
                              showIcon
                              style={{ width: "100%" }}
                              onChange={(e) => {
                                field.onChange(e.value);
                              }}
                            />
                          )}
                        />
                        <p style={{ color: "red" }}>{errors.startDate?.message}</p>
                      </div>

                      <div className="field col-12 md:col-3">
                        <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                          {t("Response Date")}
                        </h5>
                        <Controller
                          defaultValue={data ? new Date(data?.responseDate) : ""}
                          name="responseDate"
                          control={control}
                          render={({ field }) => (
                            <Calendar
                              dateFormat="dd/mm/yy"
                              value={new Date(field.value)}
                              showIcon
                              style={{ width: "100%" }}
                              onChange={(e) => {
                                field.onChange(e.value);
                              }}
                            />
                          )}
                        />
                        <p style={{ color: "red" }}>{errors.responseDate?.message}</p>
                      </div>

                      <div className="field col-12 md:col-3">
                        <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                          {t("Completed Date")}
                        </h5>
                        <Controller
                          defaultValue={data ? new Date(data?.completedDate) : ""}
                          name="completedDate"
                          control={control}
                          render={({ field }) => (
                            <Calendar
                              dateFormat="dd/mm/yy"
                              value={new Date(field.value)}
                              showIcon
                              style={{ width: "100%" }}
                              onChange={(e) => {
                                field.onChange(e.value);
                              }}
                            />
                          )}
                        />
                        <p style={{ color: "red" }}>{errors.completedDate?.message}</p>
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Change Reason"
                          name="changeReason"
                          placeholder={t("Select Change Reason")}
                          control={control}
                          errors={errors}
                          classificationLabel="ChangeReason"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Change Risk"
                          name="changeRisk"
                          placeholder={t("Select Change Risk")}
                          control={control}
                          errors={errors}
                          classificationLabel="ChangeRisk"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel={t("Channel/Source")}
                          name="channelSource"
                          placeholder={t("Select Channel/Source")}
                          control={control}
                          errors={errors}
                          classificationLabel="ChannelSource"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Investigation Reason"
                          name="investigationReason"
                          placeholder={t("Select Investigation Reason")}
                          control={control}
                          errors={errors}
                          classificationLabel="InvestigationReason"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Service Desk Team"
                          name="serviceDeskTeam"
                          placeholder={t("Select Service Desk Team")}
                          control={control}
                          errors={errors}
                          classificationLabel="ServiceDeskTeam"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Software"
                          name="software"
                          placeholder={t("Select Software")}
                          control={control}
                          errors={errors}
                          classificationLabel="Software"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>

                      <div className="field col-12 md:col-3">
                        <CustomWorkOrderClassification
                          fieldLabel="Hardware"
                          name="hardware"
                          placeholder={t("Select Hardware")}
                          control={control}
                          errors={errors}
                          classificationLabel="Hardware"
                          className="text-sm font-medium line-height-1"
                        />
                      </div>
                    </div>
                  </Fieldset>
                </div>
              )}

              <div className="field col-12">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("File Upload")}
                </h5>
                <FileUpload
                  {...register("file")}
                  maxFileSize={10000000} //10mb
                  customUpload={true}
                  // onSelect={(e: any) => {
                  //   setImageFiles((prev) => [...prev, e.originalEvent.target.files[0]]);
                  // }}
                  onSelect={(e: any) => {
                    const selectedFile = e.originalEvent.target.files[0];
                    if (selectedFile && selectedFile.size <= 10000000) {
                      // 10MB kontrolü
                      setImageFiles((prev: any) => [...prev, selectedFile]);
                    }
                  }}
                  onRemove={(e: any) => {
                    setImageFiles((prev) => prev.filter((item) => item.name !== e.file.name));
                  }}
                  auto={true}
                  multiple
                  accept="image/*"
                  emptyTemplate={<p className="m-0"> {t("Drag and drop files here to upload")} </p>}
                  chooseLabel={t("Choose")}
                  cancelLabel={t("Cancel")}
                  invalidFileSizeMessageSummary={""}
                  invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                />
              </div>
            </div>
          ) : (
            <div className="form-spinner h-auto">
              <ProgressSpinner />
            </div>
          )}

          {showComponents && (
            <ComponentPage
              showComponents={showComponents}
              setShowComponents={setShowComponents}
              selectedComponent={selectedComponent}
              setSelectedComponent={setSelectedComponent}
            />
          )}
        </TabPanel>
      </TabView>
      {/* </Dialog> */}
    </form>
  );
};

export default EditTaskForm;
