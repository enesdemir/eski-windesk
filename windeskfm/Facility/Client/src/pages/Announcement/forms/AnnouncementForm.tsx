import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { SelectButton } from "primereact/selectbutton";
import { TabPanel, TabView } from "primereact/tabview";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import CustomAnnouncementIntegrations from "@components/CustomAnnouncementIntegrations/CustomAnnouncementIntegrations";
import { SignumConfirmDialog, SignumGeneralDialog } from "@components/SignumComponents";
import {
  useAddIntegrationToAnnouncementMutation,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
} from "@graphql/mutations/announcement/announcement.mutation.hooks";
import useToast from "@hooks/useToast";
import { useAnnouncementsLazyQuery } from "@graphql/queries/announcement/announcement.queries.general.hooks";
import { AnnouncementsQuery } from "@graphql/types/announcement.generalTypes";
import { FileUpload } from "primereact/fileupload";
import { Button } from "primereact/button";

import AnnouncementService from "@services/announcement";

interface Params {
  editableId: number | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

type FileObject = {
  objectURL?: string;
  name?: string;
};

const AnnouncementForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
  const [data, setData] = useState<any>();
  const [files, setFiles] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState(true);
  const language = useAppSelector((state) => state.language.language);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<any>(null);

  const today = new Date();

  const statusTypes = [
    { name: t("Active"), value: true },
    { name: t("Passive"), value: false },
  ];

  const schema = yup.object({
    title: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
    startDate: yup.date().required(t("This field is required")).typeError(t("This field is required")),
    endDate: yup
      .date()
      .required(t("This field is required"))
      .typeError(t("This field is required"))
      .test("isGreater", t("End Date must be later than Start Date"), function (value) {
        const { startDate } = this.parent;
        if (!value || !startDate) {
          return false;
        }
        return value > startDate;
      }),
  });

  const [fetchData, { loading }] = useAnnouncementsLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        id: editableId !== undefined && editableId !== null ? +editableId : undefined,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let announcement: AnnouncementsQuery["announcements"][0] = res?.data?.announcements[0] ?? {
          documents: [],
          images: [],
        };
        Object.keys(announcement).forEach(function (key, index) {
          if (key === "startDate" || key === "endDate") {
            setValue(key, new Date(announcement[key]));
          } else if (key === "announcementStatus") {
            setSelectedStatus(announcement[key] === "1" ? true : false);
          } else if (key === "documents" || key === "images") {
            setFiles((prev: any) => [
              ...prev,
              ...announcement[key].map((file: any) => {
                return {
                  ...file,
                  objectURL: file.url,
                  name: file.name + "." + file.url.split(".").pop(),
                };
              }),
            ]);
          } else {
            setValue(key as keyof typeof announcement, announcement[key as keyof typeof announcement]);
          }
        });
      });
    }
  }, [editableId]);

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

  const [createAnnouncementMutation, { loading: createAnnouncementLoading, error: createAnnouncementError }] =
    useCreateAnnouncementMutation();

  const [updateAnnouncementMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useUpdateAnnouncementMutation();

  const [
    addIntegrationToAnnouncementMutation,
    { loading: addIntegrationToAnnouncementLoading, error: addIntegrationToAnnouncementError },
  ] = useAddIntegrationToAnnouncementMutation();

  useEffect(() => {
    if (isEdit === false) {
      reset({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
      });
      setSelectedStatus(true);
    }
  }, [isEdit]);

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;
    return null;
  };

  const removeFile = (rfile: any) => {
    if (rfile.id) {
      setFileToDelete(rfile);
      setShowDeleteConfirm(true);
    } else {
      setFiles(files.filter((file: any) => file?.objectURL !== rfile.objectURL));
    }
  };

  const confirmDeleteFile = () => {
    setFiles(
      files.filter((file: any) =>
        file?.id ? file?.id !== fileToDelete?.id : file?.objectURL !== fileToDelete?.objectURL,
      ),
    );
    if (fileToDelete.id) {
      let rfileParams = {
        idLabel: [
          {
            id: fileToDelete.id.toString(),
            labels: fileToDelete.labels,
          },
        ],
        mainNode: [
          {
            id: editableId !== undefined && editableId !== null ? editableId.toString() : "",
            labels: ["Announcement"],
          },
        ],
      };

      AnnouncementService.deleteFiles(rfileParams)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File Deleted"),
            life: 3000,
          });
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
    setShowDeleteConfirm(false);
    setFileToDelete(null);
  };

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      let newAnnouncement: any = {};
      newAnnouncement = {
        createAnnouncementInput: {
          title: data?.title,
          description: data?.description,
          // startDate: new Date(data?.startDate).toISOString(),
          // endDate: new Date(data?.endDate).toISOString(),
          startDate: moment(new Date(data?.startDate)).toISOString(true),
          endDate: moment(new Date(data?.endDate)).toISOString(true),
          announcementStatus: selectedStatus === true ? "1" : "0",
        },
      };

      createAnnouncementMutation({ variables: newAnnouncement })
        .then((res1) => {
          if (data?.integrationIDs?.length > 0) {
            let stringIntegrationIDs = data?.integrationIDs.map(String);
            let newIntegration: any = {};
            newIntegration = {
              addIntegrationToAnnouncementInput: {
                integrationIDs: stringIntegrationIDs,
                id: res1?.data?.createAnnouncement?.[0]?.id?.toString() ?? "",
              },
            };
            addIntegrationToAnnouncementMutation({ variables: newIntegration })
              .then((res) => {
                if (res?.errors) {
                  throw res.errors;
                }

              })
              .catch((error) => {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Error"),
                  detail: error.response ? error.response.data.message : error.message,
                });
              });
          }
          if (files?.length > 0) {
                const filesInput = {
                  id: +(res1?.data?.createAnnouncement?.[0]?.id ?? 0),
                  labels: res1?.data?.createAnnouncement?.[0]?.labels,
                  key: res1?.data?.createAnnouncement?.[0]?.key,
                };
                const formData: any = new FormData();

                for (let i = 0; i < files.length; i++) {
                  formData.append("documents", files[i]);
                }

                formData.append("body", JSON.stringify(filesInput));
                if (files.length > 0) {
                  AnnouncementService.addFiles(formData)
                    .then(async (res) => {
                      setFiles([]);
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


          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Announcement Created"),
            life: 3000,
          });
          if (res1?.errors) {
            throw res1.errors;
          }
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    } else {
      let updateAnnouncement: any = {};

      updateAnnouncement = {
        updateAnnouncementInput: {
          id: editableId !== undefined && editableId !== null ? editableId.toString() : undefined,
          payload: {
            title: data?.title,
            description: data?.description,
            // startDate: new Date(data?.startDate).toISOString(),
            // endDate: new Date(data?.endDate).toISOString(),
            startDate: moment(new Date(data?.startDate)).toISOString(true),
            endDate: moment(new Date(data?.endDate)).toISOString(true),
            updateAnnouncementTypeEnum: "UPDATE",
            announcementStatus: selectedStatus === true ? "1" : "0",
          },
        },
      };

      updateAnnouncementMutation({ variables: updateAnnouncement })
        .then((res) => {
          const filesInput = {
            id: +(res?.data?.updateAnnouncement?.[0]?.id ?? 0),
            labels: res?.data?.updateAnnouncement?.[0]?.labels,
            key: res?.data?.updateAnnouncement?.[0]?.key,
          };
          const formData: any = new FormData();

          for (let i = 0; i < files.length; i++) {
            formData.append("documents", files[i]);
          }

          formData.append("body", JSON.stringify(filesInput));
          if (files.length > 0) {
            AnnouncementService.addFiles(formData)
              .then(async (res) => {
                setFiles([]);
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

          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Announcement Updated"),
            life: 3000,
          });
          if (res?.errors) {
            throw res.errors;
          }
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };

  const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"] as const;
  const imageExtensions = ["jpeg", "jpg", "png"] as const;

  const getFileExtension = (file: FileObject, key: "objectURL" | "name"): string | undefined =>
    file[key]?.split(".").pop();

  const isDocument = (file: FileObject): boolean =>
    documentExtensions.includes(getFileExtension(file, "objectURL") as (typeof documentExtensions)[number]) ||
    documentExtensions.includes(getFileExtension(file, "name") as (typeof documentExtensions)[number]);

  const getImageSrc = (file: FileObject): string => {
    const fileExt = getFileExtension(file, "name");
    if (imageExtensions.includes(fileExt as (typeof imageExtensions)[number])) {
      return file.objectURL ?? "/documentIcons/null-doc.png";
    }
    return "/documentIcons/null-doc.png";
  };

  return (
    <>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={isEdit === false ? t("Add Announcement") : isEdit === true ? t("Edit Announcement") : ""}
          show={true}
          handleFormClose={handleFormClose}
          dialogStyle={{ width: "40vw" }}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
          submitButtonLoading={createAnnouncementLoading || updateAnnouncementLoading}
        >
          <TabView renderActiveOnly={false}>
            <TabPanel header={t("Form")}>
              {loading || createAnnouncementLoading || updateAnnouncementLoading ? (
                <div className="form-spinner h-auto">
                  <ProgressSpinner />
                </div>
              ) : (
                <div className="formgrid grid" id="ClientComponentFormGrid">
                  <div className="field col-6 md:col-6" id="ClientComponentFormNameBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormNameTitle"
                    >
                      {t("Title")}
                    </h5>
                    <InputText
                      className="required"
                      id="ClientComponentFormNameInputText"
                      autoComplete="off"
                      {...register("title")}
                      style={{ width: "100%" }}
                      defaultValue={data?.title || ""}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                      {errors.title?.message}
                    </p>
                  </div>

                  {isEdit === false ? (
                    <div className="field col-6 md:col-6">
                      <CustomAnnouncementIntegrations
                        fieldLabel={t("Integration Service")}
                        name="integrationIDs"
                        placeholder={t("Select Integration")}
                        control={control}
                        errors={errors}
                        className="text-sm font-medium line-height-1"
                      />
                    </div>
                  ) : null}

                  <div className="field col-12 md:col-12" id="ClientComponentFormDescriptionBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormDescriptionTitle"
                    >
                      {t("Description")}
                    </h5>
                    <InputTextarea
                      id="ClientComponentFormDescriptionInputText"
                      className="required"
                      autoComplete="off"
                      {...register("description")}
                      style={{ width: "100%" }}
                      defaultValue={data?.description || ""}
                      rows={7}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
                      {errors.description?.message}
                    </p>
                  </div>

                  <div className="field col-6 md:col-6" id="ClientComponentFormInstallationDateBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormInstallationDateTitle"
                    >
                      {t("Start Date")}
                    </h5>
                    <Controller
                      name="startDate"
                      control={control}
                      render={({ field }) => (
                        <Calendar
                          dateFormat="dd/mm/yy"
                          inputClassName="integrated-input required"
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
                    <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
                      {errors.startDate?.message}
                    </p>
                  </div>

                  <div className="field col-6 md:col-6" id="ClientComponentFormWarrantyStartDateBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormWarrantyStartDateTitle"
                    >
                      {t("End Date")}
                    </h5>
                    <Controller
                      name="endDate"
                      control={control}
                      render={({ field }) => (
                        <Calendar
                          dateFormat="dd/mm/yy"
                          inputClassName="integrated-input required"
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
                    <p style={{ color: "red" }} id="ClientComponentFormWarrantyStartDateErrorMsg">
                      {errors.endDate?.message}
                    </p>
                  </div>

                  <div className="field col-12 md:col-12">
                    <SelectButton
                      className="signum-select-button-status"
                      optionLabel="name"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.value)}
                      options={statusTypes}
                      unselectable={false}
                    />
                  </div>

                  <div className="col-12 maintenance-file-upload-div" style={{ paddingTop: "1rem" }}>
                    <div className="card">
                      <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                        {t("File Upload")}
                      </h5>
                      <FileUpload
                        {...register("file")}
                        className="file-upload-container-create-task"
                        maxFileSize={10000000} //10mb
                        customUpload={true}
                        onSelect={(e: any) => {
                          for (let i = 0; i < e.originalEvent.target.files.length; i++) {
                            const selectedFile = e.originalEvent.target.files[i];
                            // 10MB kontrolü
                            if (selectedFile && selectedFile.size <= 10000000) {
                              setFiles((prev: any) => [...prev, selectedFile]);
                            }
                          }
                        }}
                        auto={true}
                        multiple
                        accept="/*"
                        chooseOptions={{
                          icon: "pi pi-fw pi-upload",
                          label: t("Choose"),
                          className: "p-button-text file-upload-create-task",
                          iconOnly: true,
                        }}
                        emptyTemplate={<p className="m-0 text-center"> {t("Select File")} </p>}
                        itemTemplate={itemTemplate}
                        invalidFileSizeMessageSummary={""}
                        invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                      />
                      {files.map((file: any, f: any) => {
                        return (
                          <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }} key={f}>
                            <div className="flex align-items-center" style={{ width: "80%" }}>
                              {isDocument(file) ? (
                                <img
                                  alt={file.name}
                                  title={file.name}
                                  role="presentation"
                                  width={100}
                                  src={`/documentIcons/${getFileExtension(file, "name")}.png`}
                                />
                              ) : (
                                <img
                                  alt={file.name}
                                  title={file.name}
                                  role="presentation"
                                  src={getImageSrc(file)}
                                  width={100}
                                />
                              )}

                              <Button
                                label={file?.name}
                                link
                                onClick={() => window.open(file?.objectURL)}
                                disabled={!file?.url}
                              />
                            </div>
                            <Button
                              type="button"
                              icon="pi pi-times"
                              className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                              onClick={() => removeFile(file)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </TabPanel>
          </TabView>
        </SignumGeneralDialog>
      </form>
      <SignumConfirmDialog
        message={t("Are you sure you want to delete file?")}
        header={t("Confirm")}
        showConfirm={showDeleteConfirm}
        setShowConfirm={setShowDeleteConfirm}
        confirmAccept={confirmDeleteFile}
      />
    </>
  );
};

export default AnnouncementForm;
