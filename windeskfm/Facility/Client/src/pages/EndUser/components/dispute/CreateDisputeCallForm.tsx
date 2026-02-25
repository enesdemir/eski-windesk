import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { Dialog } from "primereact/dialog";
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

interface Params {
  showCreateCallDia: boolean;
  setShowCreateCallDia: React.Dispatch<React.SetStateAction<boolean>>;
  isMyWork?: boolean;
  callRefetch?: () => void;
  selectedTaskData?: any;
}

const CreateDisputeCallForm = ({
  showCreateCallDia,
  setShowCreateCallDia,
  isMyWork,
  callRefetch,
  selectedTaskData,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const showRequestTypeClassification = useFeatureFlag("show_end_user_request_type_classification_for_call");

  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [imageFiles, setImageFiles] = useState<any[]>([]);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [showMainForm, setShowMainForm] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;

  useEffect(() => {
    if (showCreateCallDia) {
      setShowInfoDialog(true);
      setShowMainForm(false);
    }
  }, [showCreateCallDia]);

  const schema = yup.object({
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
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
      requestedSpaces: null,
      description: "",
      contactNumber: "",
      file: null,
      ...(showRequestTypeClassification && { requestType: "" }),
    },
    resolver: yupResolver(schema),
  });

  const [createCallMutation, { data: createCallData, loading: createCallLoading, error: createCallError }] =
    useCreateCallMutation();
  const onSubmit = async (data: any) => {
    // Format description with dispute details
    const completedByName =
      selectedTaskData?.completedBy?.[0]?.firstName && selectedTaskData?.completedBy?.[0]?.lastName
        ? `${selectedTaskData?.completedBy?.[0]?.firstName} ${selectedTaskData?.completedBy?.[0]?.lastName}`
        : selectedTaskData?.completedBy?.[0]?.username || "";

    const formattedDescription = `İtiraz Açıklaması
${data?.description || ""}

İtiraz Konu Talep
${selectedTaskData?.taskCode || ""} - ${selectedTaskData?.description || ""}
Kapatma Kodu: ${selectedTaskData?.rootCauseConnection?.edges?.[0]?.node?.name || ""}
Kapatma Açıklaması: ${selectedTaskData?.rootCauseDescription || ""}
Kapatan Kullanıcı: ${completedByName}`;

    const callParams = {
      appointmentDate: data?.appointmentDate ? moment(data?.appointmentDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      requestedComponent:
        data?.requestedComponents?.id !== undefined
          ? [{ id: data?.requestedComponents?.id?.toString(), label: ["Component"] }]
          : [],
      contactNumber: data?.contactNumber || "",
      description: formattedDescription,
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
        selectedTaskData?.requestedSpacesConnection?.edges?.[0]?.node?.referenceId !== undefined
          ? [{ id: selectedTaskData?.requestedSpacesConnection?.edges?.[0]?.node?.referenceId, label: ["Space"] }]
          : [],
      channel: CallChannel.Dispute,
      direction: CallDirection.Inbound,
      resultCode: CallResultCode.Solved,
      status: CallStatus.Open,
      createdBy: sessionUser !== undefined ? [{ id: sessionUser, label: ["User"] }] : [],
      disputeTaskId: selectedTaskData?.id ? selectedTaskData?.id.toString() : undefined,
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
        header={<span style={{ fontSize: "1.3rem" }}>{t("Regarding Dispute and Request Submission")}</span>}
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
            Bu ekran üzerinden oluşturulan <strong>talepler, Yardım Masası Back Office</strong> personeli tarafından{" "}
            <strong>değerlendirilir.</strong> Değerlendirme, kataloglama ve yönlendirme işlemlerinin ardından{" "}
            <strong>talep, ilgili servis isteğine dönüştürülür.</strong>
          </p>
          <p style={{ marginBottom: "1rem" }}>
            Bu alanın, <strong>sözlü olarak ifade edilmesi zor, görsel veya dosya eklenmesi gereken</strong> arıza,
            şikayet ve talepler için kullanılması önerilir.
          </p>
          <p style={{ marginBottom: "0" }}>
            <strong>Acil olduğunu düşündüğünüz durumlar</strong> için <strong>Yardım Masası'na telefon ile ulaşmanız</strong>
            , süreçlerin daha hızlı ilerlemesini sağlayacaktır.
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
        title={t("Dispute Form")}
        dialogStyle={{ boxShadow: "none", width: "40vw" }}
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
                  {t("Dispute Description")}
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

              {/* <div className="field col-12 md:col-12">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Location")} <span style={{ color: "red" }}>*</span>
                </h5>
                <Controller
                  name="requestedSpaces"
                  control={control}
                  render={({ field }) => (
                    <SpaceFullTextSearch
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t("Type at least 3 letters to search")}
                      showSelectedDetails={false}
                      required={true}
                      className="w-full"
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.requestedSpaces?.message}</p>
              </div> */}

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

export default CreateDisputeCallForm;
