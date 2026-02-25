import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import moment from "moment";
import * as yup from "yup";
import env from "@env";

import { useAppSelector } from "@/app/hook";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import FacilityStructureService from "@/services/facilitystructure";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { useCreate_Issue_TaskMutation } from "@/graphql/mutations/workorder/createIssueTask.mutation.hooks";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import { Calendar } from "primereact/calendar";
import { convertServerLocalDateTime } from "@/utils/timezone.utils";
import { Customers } from "@/Enums/Common/common.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import "../styles/TaskForm.scss";

interface ISource {
  taskType: string;
  taskId: string;
}
interface Params {
  showIssueTaskForm: boolean;
  setShowIssueTaskForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedTaskType: string;
  setSelectedTaskType?: React.Dispatch<React.SetStateAction<string>>;
  setShowTaskTypeForm?: React.Dispatch<React.SetStateAction<boolean>>;
  isDefaultWorkSpace?: boolean;
  toggle?: any;
  setToggle?: any;
  isMyWork?: boolean;
  source?: ISource;
  handleRefreshTaskLists?: (createdIssue?: any) => void;
  isFromHelpDesk?: boolean;
  sourceModule?: SourceModule;
}

const CreateIssueTaskForm = ({
  showIssueTaskForm,
  setShowIssueTaskForm,
  selectedTaskType,
  setSelectedTaskType,
  setShowTaskTypeForm,
  isDefaultWorkSpace,
  toggle,
  setToggle,
  isMyWork,
  source,
  handleRefreshTaskLists,
  isFromHelpDesk = false,
  sourceModule,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [codeRequestType, setCodeRequestType] = useState("");
  const [loading, setLoading] = useState(false);
  const [requestTypeName, setRequestTypeName] = useState("");
  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );
  const isAutoAssign = env.VITE_API_IS_ISSUE_AUTO_ASSIGN_USER;

  const today = new Date();

  const schema = yup.object({
    requestedSpaces: yup.string().required(t("This field is required")),
    requestedBy: yup.string().required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
    requestType: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [createIssueTaskMutation, {}] = useCreate_Issue_TaskMutation({
    variables: {
      createTaskInput: {
        createTaskParamsInput: {
          isMyWork: null,
        },
        taskPropsInput: {
          name: null,
          description: null,
          timeZone: "Turkey",
        },
        createTaskRelationsOutInput: {
          requestedBy: [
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
        createTaskRelationsInCodeInput: {
          priority: null,
          templatedBy: "",
          issueRequestType: null,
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
        ...(isAutoAssign === "true" ? { isHelpDesk: true } : {}),
      },
      taskPropsInput: {
        name: requestTypeName,
        description: data.description,
        appointmentDate: appointmentDate,
        timeZone: "Turkey",
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: data.requestedBy,
            label: ["User"],
          },
        ],
        requestedSpaces: [
          {
            id: selectedSpace.id.toString(),
            label: selectedSpace.labels,
          },
        ],
      },
      createTaskRelationsInCodeInput: {
        priority: data.priority ? [data.priority] : undefined,
        templatedBy: selectedTaskType,
        woCategory: data.woCategory ? [data.woCategory] : undefined,
        issueRequestType: codeRequestType ? [codeRequestType] : undefined,
      },
    };
    const formData: any = new FormData();

    for (let i = 0; i < imageFiles.length; i++) {
      formData.append("document", imageFiles[i]);
    }
    setLoading(true);
    await createIssueTaskMutation({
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
          detail: `${res?.data?.create?.[0]?.taskCode} - ${requestTypeName}` + t(" created successfully"),
          life: 3000,
        });

        if (toggle !== undefined) {
          setToggle({
            value: !toggle?.value,
            goTo: "our",
          });
        }
        setShowIssueTaskForm(false);
        setShowTaskTypeForm && setShowTaskTypeForm(false);
        setLoading(false);

        handleRefreshTaskLists && handleRefreshTaskLists(res?.data?.create?.[0]);
        setShowIssueTaskForm(false);

        handleResetForm();
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setShowTaskTypeForm && setShowTaskTypeForm(false);
        setLoading(false);
      });
  };


  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    return (
      <div className="grid">
        <div className="col-12 text-left flex">
          <div className="col-8 pl-0 text-left " title={`${file.name}`}>
            {" "}
            {file.name.substring(0, 50)}
            {file.name.length > 50 ? "..." : ""}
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

  const handleResetForm = () => {
    reset(
      {
        name: "",
        requestedBy: "",
        description: "",
        priority: "",
        requestedSpaces: "",
        requestType: "",
      },
      {
        keepValues: false,
        keepDefaultValues: false,
      },
    );
    setSelectedSpace({ id: "", labels: [] });
    setImageFiles([]);
    setCodeRequestType("");
    setRequestTypeName("");
  };

  return (
    <>
      <SignumGeneralDialog
        show={showIssueTaskForm}
        setShow={setShowIssueTaskForm}
        onHide={() => setShowTaskTypeForm && setShowTaskTypeForm(false)}
        title={t("Create Issue")}
        dialogStyle={{ boxShadow: "none", width: "50vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        handleFormClose={handleResetForm}
        submitButtonLoading={loading}
      >
        <form>
          <TabView>
            <TabPanel header={t("Task")}>
              {loading === false ? (
                <div className="formgrid grid">
                  <div className="field col-12 md:col-12">
                    <CustomUserGraphql
                      fieldLabel="Requested By"
                      name="requestedBy"
                      placeholder={t("Select Requested By")}
                      control={control}
                      errors={errors}
                      setValue={setValue}
                      selectedData={data?.requestedBy}
                      isDisabled={false}
                      className="text-sm font-medium line-height-1"
                      required="required"
                    />
                  </div>

                  <div className="field col-12 md:col-12">
                    <CustomWorkOrderTreeClassification
                      fieldLabel="Subject - Definition"
                      name="requestType"
                      placeholder={t("Select Request Type")}
                      control={control}
                      errors={errors}
                      data={data?.requestType}
                      setRequestTypeName={setRequestTypeName}
                      classificationLabel="IssueRequestType"
                      className="text-sm font-medium line-height-1"
                      setCode={setCodeRequestType}
                      required="required"
                      onlyLeafSelect={true}
                      sourceModule={sourceModule}
                    />
                  </div>

                  {/* <div className="field col-12 md:col-8" id="denemeID">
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
                  </div> */}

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

                  <div className="field col-12 md:col-6">
                    <CustomWorkOrderClassification
                      fieldLabel="Priority"
                      name="priority"
                      placeholder={t("Select Priority")}
                      control={control}
                      errors={errors}
                      classificationLabel="Priority"
                      className="text-sm font-medium line-height-1"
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

          {/* <ComponentPage
            showComponents={showComponents}
            setShowComponents={setShowComponents}
            selectedComponent={selectedComponent}
            setSelectedComponent={setSelectedComponent}
          /> */}
        </form>
      </SignumGeneralDialog>
    </>
  );
};

export default CreateIssueTaskForm;
