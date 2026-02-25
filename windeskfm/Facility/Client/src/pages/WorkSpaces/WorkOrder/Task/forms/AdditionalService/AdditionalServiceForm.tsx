import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import moment from "moment";

import { convertServerLocalDateTime } from "@/utils/timezone.utils";
import { useAppSelector } from "@/app/hook";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { useCreate_Additional_Service_TaskMutation } from "@/graphql/mutations/workorder/createAdditionalService.mutation.hooks";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import { TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import FacilityStructureService from "@/services/facilitystructure";
import "../styles/TaskForm.scss";

interface ISource {
  taskType: string;
  taskId: string;
}
interface Params {
  showAdditionalServiceForm: boolean;
  setShowAdditionalServiceForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedTaskType: string;
  isDefaultWorkSpace?: boolean;
  isMyWork?: boolean;
  source?: ISource;
  handleRefreshTaskLists?: (relatedTask?: any, tabName?: TabType) => void;
  issueInformations?: any;
}

const AdditionalServiceForm = ({
  showAdditionalServiceForm,
  setShowAdditionalServiceForm,
  selectedTaskType,
  isDefaultWorkSpace,
  isMyWork,
  source,
  handleRefreshTaskLists,
  issueInformations,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [codeRequestType, setCodeRequestType] = useState("");
  const [loading, setLoading] = useState(false);
  const [requestTypeName, setRequestTypeName] = useState("");

  const today = new Date();

  const schema = yup.object({
    requestedBy: yup.string().required(t("This field is required")),
    additionalSupportRequestType: yup.string().required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
    requestedSpaces: yup.string().when({
      is: () => selectedSpace.id === "",
      then: yup.string().required(t("This field is required")),
    }),
    priority: yup.string().required(t("This field is required")),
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

  const [createAdditionalServiceTaskMutation, {}] = useCreate_Additional_Service_TaskMutation({
    variables: {
      createTaskInput: {
        createTaskParamsInput: {
          isMyWork: null,
        },
        taskPropsInput: {
          name: null,
          description: null,
          appointmentDate: null,
          timeZone: "Turkey",
        },
        createTaskRelationsOutInput: {
          requestedSpaces: [
            {
              id: null,
              label: null,
            },
          ],
          requestedBy: [
            {
              id: null,
              label: null,
            },
          ],
        },
        createTaskRelationsInCodeInput: {
          templatedBy: "",
          priority: null,
          additionalSupportRequestType: null,
        },
      },
    },
  });

  useEffect(() => {
    if (issueInformations) {
      if (issueInformations?.issueLocation) {
        let nodeParameters: any = {};
        nodeParameters = {
          identifier: issueInformations?.issueLocation?.referenceId || "",
          label: issueInformations?.issueLocation?.referenceLabel || "",
        };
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

    let taskParams = {
      createTaskParamsInput: {
        isMyWork: isMyWork,
      },
      taskPropsInput: {
        name: requestTypeName,
        description: data.description,
        appointmentDate: appointmentDate,
        timeZone: "Turkey",
      },
      createTaskRelationsOutInput: {
        requestedSpaces: [
          {
            id: selectedSpace.id.toString(),
            label: selectedSpace.labels,
          },
        ],
        requestedBy: [
          {
            id: data.requestedBy,
            label: ["User"],
          },
        ],
      },
      createTaskRelationsInCodeInput: {
        templatedBy: selectedTaskType, // Changed from [selectedTaskType] to selectedTaskType
        priority: data.priority ? [data.priority] : undefined,
        additionalSupportRequestType: [codeRequestType],
      },
      createTaskRelationsInIdInput: {
        originiatedBy: source?.taskType === TaskType.Issue ? source?.taskId : null,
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
      await createAdditionalServiceTaskMutation({
        variables: {
          createTaskInput: taskParams,
        },
      })
        .then(async (res) => {
          if (imageFiles.length > 0) {
            const task = res.data?.create[0];
            if (task && typeof task.id === "number" && typeof task.key === "string") {
              await TaskService.addFileToTask(task.id.toString(), task.key, formData);
            }
          }
          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${res?.data?.create?.[0]?.taskCode} - ${requestTypeName} ` + t("created successfully"),
            life: 3000,
          });

          setShowAdditionalServiceForm(false);
          setLoading(false);

          handleRefreshTaskLists && handleRefreshTaskLists(res?.data?.create?.[0], TabType.OurWorks);
        })
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else {
      console.warn("Please select a default workspace");
    }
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
          <div className="col pl-0 text-left ">{file.name.substring(0, 15)}</div>
          <div className="col pr-0 text-right">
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
        show={showAdditionalServiceForm}
        setShow={setShowAdditionalServiceForm}
        onHide={() => setShowAdditionalServiceForm(false)}
        title={t("Create Additional Service Request")}
        dialogStyle={{ boxShadow: "none", width: "40vw", height: "auto" }}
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
                  <div className="field col-12 md:col-6">
                    <CustomWorkOrderTreeClassification
                      fieldLabel="Request Type"
                      name="additionalSupportRequestType"
                      placeholder={t("Select Request Type")}
                      control={control}
                      errors={errors}
                      data={data?.additionalSupportRequestType}
                      classificationLabel="AdditionalSupportRequestType"
                      className="required text-sm font-medium line-height-1"
                      setCode={setCodeRequestType}
                      setRequestTypeName={setRequestTypeName}
                      required="required"
                      selectedTaskType={selectedTaskType}
                    />
                  </div>

                  <div className="field col-12 md:col-6">
                    <CustomUserGraphql
                      fieldLabel="Requested By"
                      name="requestedBy"
                      placeholder={t("Select Requested By")}
                      control={control}
                      errors={errors}
                      selectedData={issueInformations?.issueRequestedBy?.referenceId || data?.requestedBy}
                      isDisabled={false}
                      className="text-sm font-medium line-height-1"
                      required="required"
                    />
                  </div>

                  <div className="field col-12 md:col-6">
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

                  <div className="field col-12 md:col-6">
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

                  <div className="field col-12 md:col-12">
                    <CustomTaskLocation
                      fieldLabel={t("Location")}
                      name="requestedSpaces"
                      control={control}
                      errors={errors}
                      data={selectedSpace}
                      setSelectedSpace={setSelectedSpace}
                      className="text-sm font-medium line-height-1"
                      onlySpace={true}
                      required="required"
                    />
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
                        setImageFiles((prev: any) => prev.filter((file: any) => file !== selectedFile));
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
        </form>
      </SignumGeneralDialog>
    </>
  );
};

export default AdditionalServiceForm;
