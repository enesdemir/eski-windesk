import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from "@env";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

import { useAppSelector } from "@/app/hook";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { useCreate_Issue_TaskMutation } from "@/graphql/mutations/workorder/createIssueTask.mutation.hooks";
import "../styles/TaskForm.scss";
import { Customers } from "@/Enums/Common/common.enum";
import { IssueRequestType } from "@/Enums/Workorder/workorder.enum";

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
  handleRefreshTaskLists?: () => void;
  isFromHelpDesk?: boolean;
}

const CreateIssueTaskFormForEndUser = ({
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
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [] });
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [codeRequestType, setCodeRequestType] = useState("");
  const [requestTypeName, setRequestTypeName] = useState("");
  const [loading, setLoading] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const priorityFlag = useFeatureFlag("priority_flag");

  const schema = yup.object({
    requestedSpaces: yup.string().required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
    ...(env.VITE_API_CUSTOMER_CODE !== Customers.AlHakeem && {
      requestType: yup.string().required(t("This field is required")),
    }),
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

  const [createIssueTaskMutation, {}] = useCreate_Issue_TaskMutation({});
  const onSubmit = async (data: any) => {
    let taskParams: any = {
      createTaskParamsInput: {
        isMyWork: isMyWork,
      },
      taskPropsInput: {
        name: requestTypeName,
        description: data.description,
        timeZone: "Turkey",
      },
      createTaskRelationsInCodeInput: {
        priority: data.priority ? [data.priority] : undefined,
        templatedBy: selectedTaskType,
        issueRequestType:
          env.VITE_API_CUSTOMER_CODE !== Customers.AlHakeem ? (codeRequestType ? [codeRequestType] : undefined) : IssueRequestType.NewRequest,
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: sessionUser,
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
          detail: `${res?.data?.create?.[0]?.taskCode}` + t(" created successfully"),
          life: 3000,
        });

        setShowIssueTaskForm(false);
        setShowTaskTypeForm && setShowTaskTypeForm(false);
        setLoading(false);
        handleRefreshTaskLists && handleRefreshTaskLists();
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

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      handleSubmit(onSubmit)();
    }
  }

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    if (!imageFiles.find((f) => f.lastModified === file.lastModified)) {
      return null; // Do not render files outside the limit
    }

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
        // name: "",
        description: "",
        requestedSpaces: "",
        requestType: "",
        priority: null,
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
        dialogStyle={{ boxShadow: "none", width: "40vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        handleFormClose={handleResetForm}
        submitButtonLoading={loading}
      >
        <form>
          {loading === false ? (
            <div className="formgrid grid">
              {env.VITE_API_CUSTOMER_CODE !== Customers.AlHakeem && (
                <div className="field col-12 md:col-12">
                  <CustomWorkOrderTreeClassification
                    fieldLabel="What can we help with?"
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
                    moduleType="endUser"
                    onlyLeafSelect
                  />
                </div>
              )}

              {/* <div className="field col-12 md:col-12" id="denemeID">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Could you describe the topic in a few words?")}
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
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("You can write details about the subject in this section.")}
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

              {priorityFlag ? (
                <div className="field col-12 md:col-12">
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
              ) : null}

              <div className="field col-12 md:col-12" style={{ height: "auto" }}>
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("File Upload") + " - " + t("(You can upload a maximum of 5 files.)")}
                </h5>
                <FileUpload
                  {...register("file")}
                  className="file-upload-container-create-task"
                  maxFileSize={10000000} //10mb
                  customUpload={true}
                  onSelect={(e: any) => {
                    const newFiles = e.originalEvent.target.files;
                    if (imageFiles.length + newFiles.length > 5) {
                      toast.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: t("You can only upload a maximum of 5 files."),
                        life: 3000,
                      });
                      return;
                    }
                    for (let i = 0; i < newFiles.length; i++) {
                      const selectedFile = newFiles[i];
                      // 10MB kontrolü
                      if (selectedFile && selectedFile.size <= 10000000) {
                        if (!imageFiles.find((file) => file.name === selectedFile.lastModified)) {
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
        </form>
      </SignumGeneralDialog>
    </>
  );
};

export default CreateIssueTaskFormForEndUser;
