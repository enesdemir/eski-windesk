import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { FileUpload } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import FacilityStructureService from "@/services/facilitystructure";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import ComponentPage from "../../components/FormMaterials/Components/ComponentPage";
import { convertServerLocalDateTime } from "@/utils/timezone.utils";
import { useCreate_Fault_TaskMutation } from "@/graphql/mutations/workorder/createFaultTask.mutation.hooks";
import { TaskType, TabType } from "@/Enums/Workorder/workorder.enum";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import "../styles/TaskForm.scss";

interface ISource {
  taskType: string;
  taskId: string;
}
interface Params {
  showFaultTaskForm: boolean;
  setShowFaultTaskForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedTaskType: string;
  isMyWork?: boolean;
  source?: ISource;
  handleRefreshTaskLists?: (relatedTask?: any, tabName?: TabType) => void;
  issueInformations?: any;
}

const CreateFaultTaskForm = ({
  showFaultTaskForm,
  setShowFaultTaskForm,
  selectedTaskType,
  isMyWork,
  source,
  handleRefreshTaskLists,
  issueInformations,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const fileUploadRef = useRef<FileUpload>(null);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [showComponents, setShowComponents] = useState(false);
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [codeRequestType, setCodeRequestType] = useState("");
  const [codeWOCategory, setCodeWOCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [additionalDocuments, setAdditionalDocuments] = useState<any[]>([]);
  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );
  const schema = yup.object({
    name: yup
      .string()
      .required(t("This field is required"))
      .min(3, t("This field accepts min 3 characters"))
      .max(50, t("This field accepts max 50 characters")),
    requestedBy: yup.string().required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
    requestedSpaces: yup.string().when({
      is: () => selectedComponent.id === "",
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
    priority: yup.string().required(t("This field is required")),
    woCategory: yup.string().required(t("This field is required")),
    requestType: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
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
    if (selectedComponent.id) {
      let nodeParameters: any = {};
      ComponentService.nodeInfo(selectedComponent.id).then(async (res) => {
        nodeParameters = {
          label: res.data.properties.structure.label,
          identifier: res.data.properties.structure.identifier,
        };
        let tempRequestedSpaces = [
          { id: res.data.properties.structure.identifier, label: res.data.properties.structure.label },
        ];
        setData({ requestedSpaces: tempRequestedSpaces });
        FacilityStructureService.nodeInfoById(nodeParameters).then((res) => {
          setValue("requestedSpaces", res.data.properties.key);
        });
        setSelectedSpace({ id: res.data.properties.structure.identifier, labels: res.data.properties.structure.label });
      });
    }
  }, [selectedComponent.id]);

  useEffect(() => {
    if (issueInformations) {
      if (issueInformations?.issueLocation) {
        let nodeParameters: any = {};
        nodeParameters = {
          identifier: issueInformations?.issueLocation?.referenceId || "",
          label: issueInformations?.issueLocation?.referenceLabel || "",
        };
        setValue("requestedSpaces", issueInformations?.issueLocation?.referenceId);
        setSelectedSpace({
          id: issueInformations?.issueLocation?.referenceId,
          labels: issueInformations?.issueLocation?.referenceLabel,
        });

        getLocations(nodeParameters);
      }
      if (issueInformations?.issueRequestedBy) {
        setValue("requestedBy", issueInformations?.issueRequestedBy?.referenceId);
      }

      if (issueInformations?.issueDescription) {
        setValue("description", issueInformations?.issueDescription);
      }

      if (issueInformations?.issuePriority) {
        setValue("priority", issueInformations?.issuePriority?.code);
      }

      if (issueInformations?.issueSummary) {
        setValue("name", issueInformations?.issueSummary);
      }
    }
  }, [issueInformations]);

  useEffect(() => {
    if (issueInformations?.documents?.length > 0) {
      const initializeFileUpload = () => {
        if (fileUploadRef.current) {
          fileUploadRef.current.setFiles(issueInformations.documents.map((item: any) => ({ ...item, isLink: true })));
          setAdditionalDocuments(issueInformations.documents);
        } else {
          // If ref is not ready, try again after a short delay
          setTimeout(initializeFileUpload, 100);
        }
      };

      initializeFileUpload();
    }
  }, [issueInformations?.documents]);

  useEffect(() => {
    if (selectedComponent) {
      setValue("relatedComponentOf", selectedComponent.id);
    }
  }, [selectedComponent]);

  useEffect(() => {
    if (selectedComponent) {
      setValue("relatedComponentOf", selectedComponent.id);
    }
  }, [selectedComponent]);
  const [createFaultTaskMutation, { data: faultData }] = useCreate_Fault_TaskMutation({
    variables: {
      createTaskInput: {
        taskPropsInput: {
          name: null,
          appointmentDate: null,
          description: null,
          timeZone: "Turkey",
        },
        createTaskParamsInput: {
          isMyWork: null,
        },
        createTaskRelationsInCodeInput: {
          priority: [],
          requestType: [],
          templatedBy: "",
          woCategory: [],
        },
        createTaskRelationsInIdInput: {
          originiatedBy: null,
        },
        createTaskRelationsOutInput: {
          requestedBy: [
            {
              id: null,
            },
          ],
          requestedComponents: [
            {
              id: null,
            },
          ],
          requestedSpaces: [
            {
              id: null,
              label: null,
            },
          ],
        },
      },
    },
  });
  const onSubmit = async (data: any) => {
    let appointmentDate;
    if (data.appointmentDate && defaultWorkSpace.timezone) {
      appointmentDate = moment(convertServerLocalDateTime(data?.appointmentDate, defaultWorkSpace.timezone)).format();
    } else if (data.appointmentDate) {
      toast.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Please select a default workspace"),
        life: 3000,
      });
    }

    let taskParams: any = {
      createTaskParamsInput: {
        isMyWork: isMyWork,
      },
      taskPropsInput: {
        name: data.name,
        appointmentDate: appointmentDate,
        description: data.description,
        tag: data?.tag ? [data.tag] : [],
        timeZone: "Turkey",
      },
      createTaskRelationsInCodeInput: {
        priority: data.priority ? [data.priority] : undefined,
        templatedBy: selectedTaskType,
        woCategory: codeWOCategory ? [codeWOCategory] : undefined,
        requestType: codeRequestType ? [codeRequestType] : undefined,
      },
      createTaskRelationsInIdInput: {
        originiatedBy: source?.taskType === TaskType.Issue ? source?.taskId : null,
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: data.requestedBy,
            label: ["User"],
          },
        ],
        requestedComponents:
          selectedComponent && selectedComponent?.id && selectedComponent?.name?.length > 0
            ? [
              {
                id: selectedComponent.id.toString(),
                label: [selectedComponent.name],
              },
            ]
            : undefined,
        requestedSpaces: [
          {
            id: selectedSpace.id.toString(),
            label: selectedSpace.labels,
          },
        ],
      },
    };

    const formData: any = new FormData();

    for (let i = 0; i < imageFiles.length; i++) {
      formData.append("document", imageFiles[i]);
    }
    if (
      (data.appointmentDate && defaultWorkSpace.timezone) ||
      !data.appointmentDate ||
      data.appointmentDate === "" ||
      data.appointmentDate === null
    ) {
      setLoading(true);
      await createFaultTaskMutation({
        variables: {
          createTaskInput: taskParams,
        },
      })
        .then(async (res) => {
          if (additionalDocuments?.length > 0) {
            const task = res.data?.create[0];
            if (task && typeof task.id === "number" && typeof task.key === "string") {
              await TaskService.addFileToTaskWithLinks(task.id.toString(), task.key, { files: additionalDocuments.map((item: any) => ({ name: item.name, url: item.url })) });
            }
          }
          if (imageFiles?.length > 0) {
            const task = res.data?.create[0];
            if (task && typeof task.id === "number" && typeof task.key === "string") {
              await TaskService.addFileToTask(task.id.toString(), task.key, formData);
            }
          }

          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${res?.data?.create?.[0]?.taskCode} - ${data.name} ` + t("created successfully"),
            life: 3000,
          });

          setShowFaultTaskForm(false);
          setLoading(false);

          handleRefreshTaskLists && handleRefreshTaskLists(res?.data?.create?.[0], TabType.OurWorks);
        })
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.message : err.message,
            life: 3000,
          });
          // setShowTaskTypeForm && setShowTaskTypeForm(false);
          setValue("requestedComponents", selectedComponent.name);
          setLoading(false);
        });
    } else {
      console.warn("Please select a default workspace");
    }
  };

  const getLocations = async (nodeParameters: any) => {
    await FacilityStructureService.nodeInfoById(nodeParameters)
      .then((res) => {
        setValue("requestedSpaces", res?.data?.properties?.key);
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

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      handleSubmit(onSubmit)();
    }
  }

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    return (
      <div className="grid">
        <div className="col-12 text-left flex">
          <div className="col-8 pl-0 text-left " title={`${file.name}`}>
            {file?.name.substring(0, 50)}
            {file?.name?.length > 50 ? "..." : ""}
          </div>
          <div className="col-4 pr-0 text-right">
            <Button
              type="button"
              icon="pi pi-times"
              className="p-button-outlined p-button-rounded p-button-danger"
              onClick={() => props.onRemove()}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <SignumGeneralDialog
        show={showFaultTaskForm}
        setShow={setShowFaultTaskForm}
        onHide={() => setShowFaultTaskForm(false)}
        title={t("Create Task")}
        dialogStyle={{ boxShadow: "none", width: "50vw", height: "auto" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loading}
      >
        <form>
          <TabView>
            <TabPanel header={t("Task")}>
              {loading === false ? (
                <div className="formgrid grid">
                  <div className="field col-12 md:col-8" id="denemeID">
                    <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                      {t("Summary2")}
                    </h5>
                    <InputText
                      className="required"
                      autoComplete="off"
                      {...register("name")}
                      style={{ width: "100%" }}
                      defaultValue={data?.name || ""}
                      onKeyDown={handleKeyDown}
                    />
                    <p style={{ color: "red" }}>{errors.name?.message}</p>
                  </div>

                  {/* <div className="field col-12 md:col-4">
                    <CustomUser
                      fieldLabel="Requested By"c
                      name="requestedBy"
                      placeholder={t("Select Requested By")}
                      control={control}
                      errors={errors}
                      data={data?.requestedBy}
                      isDisabled={false}
                      className="text-sm font-medium line-height-1"
                      required="required"
                    />
                  </div> */}

                  <div className="field col-12 md:col-4">
                    <CustomUserGraphql
                      fieldLabel="Requested By"
                      name="requestedBy"
                      placeholder={t("Select Requested By")}
                      control={control}
                      errors={errors}
                      setValue={setValue}
                      selectedData={issueInformations?.issueRequestedBy?.referenceId || data?.requestedBy}
                      isDisabled={false}
                      className="text-sm font-medium line-height-1"
                      required="required"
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
                          className="integrated-input"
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
                  </div>

                  <div className="field col-12 md:col-4">
                    <CustomWorkOrderTreeClassification
                      fieldLabel="Category"
                      name="woCategory"
                      placeholder={t("Select Category")}
                      control={control}
                      errors={errors}
                      data={data?.woCategory}
                      classificationLabel="WoCategory"
                      className="required text-sm font-medium line-height-1"
                      setCode={setCodeWOCategory}
                      required="required"
                    />
                  </div>

                  <div className="field col-12 md:col-4">
                    <CustomWorkOrderClassification
                      fieldLabel="Priority"
                      name="priority"
                      placeholder={t("Select Priority")}
                      control={control}
                      errors={errors}
                      classificationLabel="Priority"
                      className="text-sm font-medium line-height-1"
                      required="required"
                    />
                  </div>

                  <div className="field col-12 md:col-4">
                    <CustomTaskLocation
                      fieldLabel={t("Location")}
                      name="requestedSpaces"
                      control={control}
                      errors={errors}
                      data={selectedSpace}
                      setSelectedSpace={setSelectedSpace}
                      className="text-sm font-medium line-height-1"
                      required="required"
                      onlySpace={true}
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
                      required="required"
                      setCode={setCodeRequestType}
                      selectedTaskType={selectedTaskType}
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
                          inputClassName="integrated-input"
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

                  <div className="field col-12">
                    <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                      {t("Description")}
                    </h5>
                    <InputTextarea
                      className="required"
                      autoComplete="off"
                      {...register("description")}
                      style={{ width: "100%", resize: "none" }}
                      defaultValue={data?.description || ""}
                      rows={6}
                    />
                    <p style={{ color: "red" }}>{errors.description?.message}</p>
                  </div>

                  <div className="field col-12" style={{ height: "auto" }}>
                    <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                      {t("File Upload")}
                    </h5>
                    <FileUpload
                      {...register("file")}
                      ref={fileUploadRef}
                      className="file-upload-container-create-task"
                      maxFileSize={10000000} //10mb
                      customUpload={true}
                      // onSelect={(e: any) => {
                      //   setImageFiles((prev) => [...prev, e.originalEvent.target.files[0]]);
                      // }}
                      onSelect={(e: any) => {
                        for (let i = 0; i < e.originalEvent.target.files.length; i++) {
                          const selectedFile = e.originalEvent.target.files[i];
                          // 10MB kontrolü
                          if (selectedFile && selectedFile.size <= 10000000) {
                            if (!imageFiles.find((file) => file.name === selectedFile.name)) {
                              setImageFiles((prev: any) => [...prev, selectedFile]);
                            }
                          }
                        }
                      }}
                      onRemove={(e: any) => {
                        const selectedFile = e.file;
                        if (selectedFile?.isLink) {
                          setAdditionalDocuments((prev: any) => prev.filter((file: any) => file.id !== selectedFile.id));
                        } else {
                          setImageFiles((prev: any) => prev.filter((file: any) => file !== selectedFile));
                        }
                      }}
                      auto={true}
                      multiple
                      accept="/*"
                      chooseLabel={t("Choose")}
                      chooseOptions={{
                        icon: "pi pi-fw pi-upload",
                        label: t("Choose"),
                        className: "p-button-text file-upload-create-task",
                        iconOnly: true,
                      }}
                      // emptyTemplate={<p className="m-0"> {t("Drag and drop files to here to upload")} </p>}
                      //Implemente edilmemiş drag and drop olduğunda yeniden açılacak

                      itemTemplate={itemTemplate}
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
            </TabPanel>
          </TabView>

          <ComponentPage
            showComponents={showComponents}
            setShowComponents={setShowComponents}
            selectedComponent={selectedComponent}
            setSelectedComponent={setSelectedComponent}
          />
        </form>
      </SignumGeneralDialog>
    </>
  );
};

export default CreateFaultTaskForm;
