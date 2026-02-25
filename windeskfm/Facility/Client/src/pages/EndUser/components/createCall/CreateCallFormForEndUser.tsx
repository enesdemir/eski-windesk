import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { Dialog } from "primereact/dialog";
import { Checkbox } from "primereact/checkbox";
import React, { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from "@env";
import moment from "moment";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { useCreateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { CallDirection, CallStatus, CallChannel, CallResultCode } from "@/graphql/types/workorder.types.d";
import { InputMask } from "primereact/inputmask";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CallService from "@/services/call";
import SpaceFullTextSearch from "@/pages/CallCenter/components/SpaceFullTextSearch";
import {
  useUserDefaultLocationLazyQuery
} from "@/graphql/queries/workorder/callList.queries.general.hooks";
import useGetSpacesById from "@/hooks/useGetSpaces";
import { useSetUserDefaultLocationMutation } from "@/graphql/mutations/workorder/userVirtual.mutations.hooks";

interface Params {
  showCreateCallDia: boolean;
  setShowCreateCallDia: React.Dispatch<React.SetStateAction<boolean>>;
  isMyWork?: boolean;
  callRefetch?: () => void;
}

const CreateCallFormForEndUser = ({ showCreateCallDia, setShowCreateCallDia, isMyWork, callRefetch }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const showRequestTypeClassification = useFeatureFlag("show_end_user_request_type_classification_for_call");

  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [showMainForm, setShowMainForm] = useState(false);
  const [defaultLocationId, setDefaultLocationId] = useState<string>("");

  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;

  const [
    getUserDefaultLocation,
    { data: userDefaultLocationData, loading: userDefaultLocationLoading, error: userDefaultLocationError },
  ] = useUserDefaultLocationLazyQuery({
    variables: {
      where: { referenceId: sessionUser },
      defaultLocationConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const { data: locationData, loading: locationLoading } = useGetSpacesById(defaultLocationId);

  useEffect(() => {
    if (!showCreateCallDia) {
      return;
    }

    setShowInfoDialog(true);
    setShowMainForm(false);

    getUserDefaultLocation().then((res) => {
      setDefaultLocationId(
        res?.data?.userVirtualWorkSpaces?.[0]?.defaultLocationConnection?.edges?.[0]?.node.referenceId || "",
      );
    });
  }, [showCreateCallDia]);

  useEffect(() => {
    if (!locationData || locationData.length === 0) {
      return;
    }

    const { space, floor, block, building } = locationData?.[0] || {};
    const locationAllPath = [space?.code, building?.name, block?.name, floor?.name, space?.name]
      .filter(Boolean)
      .join(" >> ");

    setValue("requestedSpaces", {
      spaceId: locationData?.[0]?.space?.id?.toString(),
      hierarchy: locationAllPath,
    });
    setValue("isDefaultLocation", true);
  }, [locationData]);

  const schema = yup.object({
    requestedSpaces: yup.object().required(t("This field is required")).nullable(),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),

    isDefaultLocation: yup.boolean().default(false),

    ...(showRequestTypeClassification && {
      requestType: yup.string().required(t("This field is required")),
    }),
  });

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
      requestedSpaces: null,
      description: "",
      contactNumber: "",
      file: null,
      isDefaultLocation: false,
      ...(showRequestTypeClassification && { requestType: "" }),
    },
    resolver: yupResolver(schema),
  });

  const [createCallMutation, { data: createCallData, loading: createCallLoading, error: createCallError }] =
    useCreateCallMutation();

  const [
    setUserDefaultLocationMutation,
    { loading: setUserDefaultLocationLoading, error: setUserDefaultLocationError },
  ] = useSetUserDefaultLocationMutation();

  const handleDefaultLocationChange = async (checked: boolean) => {
    const currentSpaceId = getValues("requestedSpaces")?.spaceId;

    await setUserDefaultLocationMutation({
      variables: {
        setDefaultLocationInput: {
          isDefaultLocation: checked,
          spaceId: checked ? currentSpaceId : undefined,
        },
      },
    }).then(() => {
      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: checked ? t("Default location set successfully") : t("Default location removed successfully"),
        life: 3000,
      });
    });
  };

  const onSubmit = async (data: any) => {
    const callParams = {
      appointmentDate: data?.appointmentDate ? moment(data?.appointmentDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      requestedComponent:
        data?.requestedComponents?.id !== undefined
          ? [{ id: data?.requestedComponents?.id?.toString(), label: ["Component"] }]
          : [],
      contactNumber: data?.contactNumber || "",
      description: data?.description || "",
      issueRequestType: showRequestTypeClassification && data?.requestType ? [data?.requestType] : [],
      requestedBy:
        sessionUser !== undefined
          ? [
              {
                id: sessionUser,
                label: ["User"],
              },
            ]
          : [],
      requestedSpaceFrom:
        data?.requestedSpaces?.spaceId !== undefined ? [{ id: data?.requestedSpaces?.spaceId, label: ["Space"] }] : [],
      channel: CallChannel.Web,
      direction: CallDirection.Inbound,
      resultCode: CallResultCode.Solved,
      status: CallStatus.Open,
      createdBy: sessionUser !== undefined ? [{ id: sessionUser, label: ["User"] }] : [],
    };

    const formData: any = new FormData();

    for (let i = 0; i < imageFiles.length; i++) {
      formData.append("document", imageFiles[i]);
    }
    await createCallMutation({
      variables: {
        createCallInput: callParams,
      },
    })
      .then(async (res) => {
        if (imageFiles?.length > 0) {
          const call = res.data?.createCall[0];
          if (call && typeof call.id === "number" && typeof call.key === "string") {
            setDocumentLoading(true);
            await CallService.addFileToCall(call.id.toString(), call.key, formData).then(() => {
              setDocumentLoading(false);
            });
          }
        }
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t(`${res?.data?.createCall?.[0]?.code}` + t(" created successfully")),
          life: 3000,
        });

        setShowCreateCallDia(false);
        handleResetForm();
        callRefetch && callRefetch();
      })

      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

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
        ...data,
        description: "",
        requestedSpaces: null,
        contactNumber: "",
        file: null,
        isDefaultLocation: false,
        ...(showRequestTypeClassification && { requestType: "" }),
      },
      {
        keepValues: false,
        keepDefaultValues: false,
      },
    );
    setImageFiles([]);
    setShowInfoDialog(false);
    setShowMainForm(false);
    setDefaultLocationId("");
  };

  const handleInfoDialogClose = () => {
    setShowInfoDialog(false);
    setShowCreateCallDia(false);
    handleResetForm();
  };

  const handleInfoDialogAccept = () => {
    setShowInfoDialog(false);
    setShowMainForm(true);
  };

  return (
    <>
      {/* Bilgilendirme Mesajı*/}
      <Dialog
        visible={showInfoDialog}
        onHide={handleInfoDialogClose}
        header={<span style={{ fontSize: "1.3rem" }}>{t("Regarding Call Submission")}</span>}
        modal
        style={{ width: "40vw" }}
        footer={
          <div>
            <Button label={t("Cancel")} icon="pi pi-times" className="p-button-text" onClick={handleInfoDialogClose} />
            <Button label={t("Ok")} icon="pi pi-check" className="p-button-primary" onClick={handleInfoDialogAccept} />
          </div>
        }
      >
        <div style={{ padding: "1rem 0", lineHeight: "1.6", fontSize: "1.1rem" }}>
          <p style={{ marginBottom: "1rem" }}>
            Bu alandan açılmakta olan <strong>talepler, Yardım Masası Back Office</strong> personeli tarafından{" "}
            <strong>değerlendirilmektedir.</strong> Değerlendirme, kataloglama ve yönlendirme işlemlerinin ardından{" "}
            <strong>talep, servis isteğine dönüştürülür.</strong>
          </p>
          <p style={{ marginBottom: "1rem" }}>
            Bu alanın, <strong>sözlü olarak anlatılamayacak, görsel veya dosya eklenmesi gereken</strong> arıza, şikâyet
            ve talepler için kullanılması önerilmektedir.
          </p>
          <p style={{ marginBottom: "0" }}>
            <strong>Aciliyet arz ettiğini düşündüğünüz durumlar</strong> için{" "}
            <strong>Yardım Masası'na telefon üzerinden ulaşılması</strong>, süreçlerin daha hızlı yürütülmesini
            sağlayacaktır.
          </p>
        </div>
      </Dialog>

      <SignumGeneralDialog
        show={showMainForm}
        setShow={setShowMainForm}
        onHide={() => {
          setShowMainForm(false);
          setShowCreateCallDia(false);
          handleResetForm();
        }}
        title={t("Create Call")}
        dialogStyle={{ boxShadow: "none", width: "50vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        handleFormClose={handleResetForm}
        submitButtonLoading={createCallLoading || documentLoading}
      >
        <form>
          {createCallLoading === false && documentLoading === false ? (
            <div className="formgrid grid">
              {showRequestTypeClassification && (
                <div className="field col-12 md:col-12">
                  <CustomWorkOrderClassification
                    fieldLabel="What can we help with?"
                    name="requestType"
                    placeholder={t("Select Request Type")}
                    control={control}
                    errors={errors}
                    classificationLabel="IssueRequestType"
                    className="text-sm font-medium line-height-1"
                    required="required"
                  />
                </div>
              )}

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
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Location")} <span style={{ color: "red" }}>*</span>
                </h5>
                <Controller
                  name="requestedSpaces"
                  control={control}
                  render={({ field }) => (
                    <SpaceFullTextSearch
                      value={field.value}
                      onChange={(value) => {
                        const prevSpaceId = field.value?.spaceId;
                        const nextSpaceId = value?.spaceId;
                        field.onChange(value);
                        if (!nextSpaceId || prevSpaceId !== nextSpaceId) {
                          setValue("isDefaultLocation", false);
                        }
                      }}
                      placeholder={t("Type at least 3 letters to search")}
                      showSelectedDetails={false}
                      required={true}
                      className="w-full"
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.requestedSpaces?.message}</p>
              </div>

              <div className="field col-12 md:col-12">
                <Controller
                  name="isDefaultLocation"
                  control={control}
                  render={({ field }) => (
                    <div className="flex align-items-center">
                      <Checkbox
                        inputId="isDefaultLocation"
                        checked={!!field.value}
                        onChange={async (e) => {
                          const hasLocation = !!getValues("requestedSpaces")?.spaceId;
                          if (e.checked && !hasLocation) {
                            toast.current?.show({
                              severity: "warn",
                              summary: t("Warning"),
                              detail: t("Please select a location"),
                              life: 3000,
                            });
                            field.onChange(false);
                            return;
                          }
                          field.onChange(e.checked);
                          await handleDefaultLocationChange(!!e.checked);
                        }}
                      />
                      <label htmlFor="isDefaultLocation" className="ml-2">
                        {t("Default Location")}
                      </label>
                    </div>
                  )}
                />
              </div>

              <div className="field col-12 md:col-12">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Contact Number")}
                </h5>
                <InputMask
                  mask="0(999)999-99-99"
                  placeholder="0(___)__-__-__"
                  autoComplete="off"
                  {...register("contactNumber")}
                  style={{ width: "100%", resize: "none" }}
                  maxLength={500}
                />
                <p style={{ color: "red" }}>{errors.contactNumber?.message}</p>
              </div>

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

export default CreateCallFormForEndUser;
