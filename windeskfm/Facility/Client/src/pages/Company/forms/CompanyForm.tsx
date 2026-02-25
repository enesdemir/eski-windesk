import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ProgressSpinner } from "primereact/progressspinner";
import { FileUpload } from "primereact/fileupload";
import axios from "axios";
import { useAppSelector } from "@/app/hook";
import env from "@env";
import useToast from "@/hooks/useToast";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { Dropdown } from "primereact/dropdown";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useCreateAnnouncementMutation } from "@/graphql/mutations/site/announcementsAndNews.mutation.hooks";
import { useUpdateAnnouncementsMutation } from "@/graphql/mutations/site/updateAnnouncementsAndNews.mutation.general.hooks";
import { Button } from "primereact/button";
import { setInterval } from "timers/promises";
import { useUpdateCompaniesMutation } from "@/graphql/queries/site/updateCompany.queries.general.hooks";
import { useCreateCompanyMutation } from "@/graphql/mutations/site/createCompany.mutation.hooks";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  selectedItem: null | any;
  addDia: boolean;
  editDia: boolean;
  setAddDia: (value: boolean) => void;
  setEditDia: (value: boolean) => void;
  refetchTable: () => void;
}

export const CompanyForm = ({ selectedItem, addDia, editDia, setAddDia, setEditDia, refetchTable }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const refUpload = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [spinner, setSpinner] = useState(false);
  const [data, setData] = useState<any>();
  const [loading, setLoading] = useState<boolean>(false);
  const [imageFlag, setImageFlag] = useState<boolean>(true);
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [file, setFile] = useState<any>(null);
  const [files, setFiles] = useState<any[]>([]);

  const financialTransactionIntegrationFlag = useFeatureFlag("financial_transaction_integration");

  const schema = yup.object({
    VKN_TCKN: yup.string().required(t("This field is required")),
    commercialTitle: yup.string().required(t("This field is required")),
    companyTypeValue: yup.string().required(t("This field is required")),
    email: yup.string().email(t("Invalid email format")).max(100, t("This field accepts max 100 characters")),
    phone: yup.string().max(20, t("This field accepts max 20 characters")),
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

  const [
    updateCompaniesMutation,
    { data: updatedCompanyData, loading: updatedCompanyLoading, error: updatedCompanyError },
  ] = useUpdateCompaniesMutation();

  const [
    createCompanyMutation,
    { data: createdCompanyData, loading: createdCompanyLoading, error: createdCompanyError },
  ] = useCreateCompanyMutation();

  useEffect(() => {
    if (refUpload.current) {
      refUpload.current.setUploadedFiles(files);
    }
  }, [files]);

  useEffect(() => {
    setData(selectedItem);
    if (selectedItem) {
      reset(selectedItem);
    }
    if (editDia && selectedItem && selectedItem.documentUrl && selectedItem.documentName) {
      const fileObj = {
        name: selectedItem.documentName,
        objectURL: selectedItem.documentUrl,
        url: selectedItem.documentUrl,
        type: "image",
        size: 0,
      };
      setFiles([fileObj]);
      if (refUpload.current) {
        refUpload.current.setUploadedFiles([fileObj]);
      }
    } else if (editDia) {
      setFiles([]);
      if (refUpload.current) {
        refUpload.current.setUploadedFiles([]);
      }
    }
  }, [editDia, selectedItem]);

  const onSelect = async (e: any) => {
    const file = e.files[0];
    // const allowedExtensions = ["png", "jpeg", "jpg"];
    const fileExtension = file.name.split(".").pop().toLowerCase();
    // if (!allowedExtensions.includes(fileExtension)) {
    //   toast?.current?.show({
    //     severity: "error",
    //     summary: t("Error"),
    //     detail: t("Only .png, .jpeg or .jpg files are allowed."),
    //     life: 3000,
    //   });
    //   refUpload.current.clear();
    //   return;
    // }
    const url = env.VITE_API_SITE + "document/createDocumentWithUpload";

    const formData = new FormData();
    formData.append("files", file);
    const config = {
      headers: {
        "content-type": "multipart/form-data",
        Authorization: "Bearer " + token,
      },
    };
    setSpinner(true);
    setLoading(true);
    await axios
      .post(url, formData, config)
      .then((response) => {
        setSpinner(false);

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("File uploaded"),
          life: 3000,
        });
        setFile(response.data);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
    setFiles(e.files);
    setImageFlag(false);
  };

  const onEditSubmit = async (formValues: any) => {
    try {
      setLoading(true);
      await updateCompaniesMutation({
        variables: {
          where: { uid: selectedItem.uid },
          update: {
            VKN_TCKN: formValues.VKN_TCKN,
            commercialTitle: formValues.commercialTitle,
            businessAddress: formValues.businessAddress,
            taxOffice: formValues.taxOffice,
            mersisNumber: formValues.mersisNumber,
            chamberRegistrationNumber: formValues.chamberRegistrationNumber,
            tradeRegistryNumber: formValues.tradeRegistryNumber,
            companyType: formValues.companyTypeValue,
            phone: formValues.phone,
            email: formValues.email,
            Document: file
              ? [
                  {
                    create: [
                      {
                        node: {
                          name: file.documents[0].fileName,
                          url: file.documents[0].url,
                        },
                      },
                    ],
                  },
                ]
              : [],
          },
        },
      });
      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("The company was updated successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update the company"),
        life: 3000,
      });
    } finally {
      reset();
      setAddDia(false);
      setEditDia(false);
      setLoading(false);
      refetchTable();
    }
  };

  const onSubmit = async (formValues: any) => {
    try {
      setLoading(true);
      const res = await createCompanyMutation({
        variables: {
          input: {
            VKN_TCKN: formValues.VKN_TCKN,
            commercialTitle: formValues.commercialTitle,
            businessAddress: formValues.businessAddress,
            taxOffice: formValues.taxOffice,
            mersisNumber: formValues.mersisNumber,
            chamberRegistrationNumber: formValues.chamberRegistrationNumber,
            tradeRegistryNumber: formValues.tradeRegistryNumber,
            companyType: formValues.companyTypeValue,
            phone: formValues.phone,
            email: formValues.email,
            document: file
              ? [
                  {
                    name: file.documents[0].fileName,
                    url: file.documents[0].url,
                  },
                ]
              : [],
          },
        },
      });

      if (res) {
        toast.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("The company was created successfully."),
          life: 3000,
        });
        refetchTable();
        reset();
        setAddDia(false);
        setEditDia(false);
      }
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to create the company."),
        life: 3000,
      });
      reset();
      setAddDia(false);
      setEditDia(false);
    } finally {
      setLoading(false);
    }
  };
  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;
    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center" style={{ width: "40%" }}>
          <img alt={file.name} role="presentation" src={file.objectURL} width={100} />
          <span className="flex flex-column text-left ml-3">
            {file.name}
            <small>{new Date().toLocaleDateString()}</small>
          </span>
        </div>
        <Button
          type="button"
          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
          onClick={() => {
            refUpload.current.clear();
          }}
        >
          <span className="pi pi-times"></span>
        </Button>
      </div>
    );
  };
  const setCommercialValues = async () => {
    setButtonLoading(true);

    setValue("commercialTitle", "Demo Title");
    setValue("businessAddress", "Demo Address");
    setValue("taxOffice", "Demo Tax Office");

    setButtonLoading(false);
  };

  return (
    <>
      <form id="CompanyForm">
        <SignumGeneralDialog
          title={editDia ? t("Edit Company") : addDia ? t("Add Company") : ""}
          show={true}
          handleFormClose={() => {
            setAddDia(false);
            setEditDia(false);
          }}
          handleSubmit={addDia ? handleSubmit(onSubmit) : editDia ? handleSubmit(onEditSubmit) : undefined}
          submitButtonLoading={loading}
        >
          <div className="formgrid grid mt-4" id="AnnouncementsFormGrid">
            <div className="field col-12 md:col-12">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("VKN/TCKN")}
              </h6>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("VKN_TCKN")}
                  style={{ flex: 1 }}
                  defaultValue={data?.VKN_TCKN || ""}
                  placeholder={t("Enter TCKN or VKN")}
                  disabled={buttonLoading}
                />
                {!financialTransactionIntegrationFlag && (
                  <Button
                    type="button"
                    icon={<span className="pi pi-check"></span>}
                    //className="p-button-sm"
                    style={{ minWidth: "100px" }}
                    onClick={() => {
                      setCommercialValues();
                    }}
                    loading={buttonLoading}
                    label={t("Verify")}
                  ></Button>
                )}
              </div>
              <p style={{ color: "red" }}>{errors.VKN_TCKN?.message}</p>
            </div>
            <div className="field col-12 md:col-12">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Commercial Title")}
              </h6>
              <InputText
                className={`required${!financialTransactionIntegrationFlag ? " input-disabled" : ""}`}
                autoComplete="off"
                {...register("commercialTitle")}
                style={{ width: "100%" }}
                defaultValue={data?.commercialTitle || ""}
                disabled={!financialTransactionIntegrationFlag}
              />
              <p style={{ color: "red" }}>{errors.commercialTitle?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Business Address")}</h6>
              <InputText
                className={`${!financialTransactionIntegrationFlag ? "input-disabled" : ""}`}
                autoComplete="off"
                {...register("businessAddress")}
                style={{ width: "100%" }}
                defaultValue={data?.businessAddress || ""}
                disabled={!financialTransactionIntegrationFlag}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Tax Office")}</h6>
              <InputText
                className={`${!financialTransactionIntegrationFlag ? "input-disabled" : ""}`}
                autoComplete="off"
                {...register("taxOffice")}
                style={{ width: "100%" }}
                defaultValue={data?.taxOffice || ""}
                disabled={!financialTransactionIntegrationFlag}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Mersis Number")}</h6>
              <InputText
                autoComplete="off"
                {...register("mersisNumber")}
                style={{ width: "100%" }}
                defaultValue={data?.mersisNumber || ""}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Chamber Registration Number")}</h6>
              <InputText
                autoComplete="off"
                {...register("chamberRegistrationNumber")}
                style={{ width: "100%" }}
                defaultValue={data?.chamberRegistrationNumber || ""}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Trade Registry Number")}</h6>
              <InputText
                autoComplete="off"
                {...register("tradeRegistryNumber")}
                style={{ width: "100%" }}
                defaultValue={data?.tradeRegistryNumber || ""}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Company Type")}
              </h6>

              <Controller
                name="companyTypeValue"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    className="required"
                    options={[
                      { label: t("Company"), value: "Company" },
                      { label: t("Institution"), value: "Institution" },
                      { label: t("Enforcement Office"), value: "Enforcement Office" },
                      { label: t("Law Firm"), value: "Law Firm" },
                      { label: t("Site Management"), value: "Site Management" },
                    ]}
                    placeholder={t("Select Type")}
                    style={{ width: "100%" }}
                    value={field.value}
                    defaultValue={data?.type || ""}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.companyTypeValue?.message}</p>
            </div>

            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Email Address")}</h6>
              <InputText
                type="email"
                placeholder={t("example@email.com")}
                autoComplete="off"
                {...register("email")}
                style={{ width: "100%" }}
                defaultValue={data?.email || ""}
              />
              <p style={{ color: "red" }}>{errors.email?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Phone")}</h6>
              <InputText
                placeholder="+90 5xx xxx xx xx"
                autoComplete="off"
                {...register("phone")}
                style={{ width: "100%" }}
                defaultValue={data?.phone || ""}
              />
              <p style={{ color: "red" }}>{errors.phone?.message}</p>
            </div>
          </div>

          {spinner ? (
            <ProgressSpinner />
          ) : (
            <div className="field col-12 maintenance-file-upload-div pt-3">
              <div className="card">
                <h6 style={{ marginBottom: "0.5em" }}></h6>

                <FileUpload
                  ref={refUpload}
                  maxFileSize={10000000}
                  customUpload={true}
                  onSelect={onSelect}
                  auto={false}
                  multiple={false}
                  accept="image/*"
                  emptyTemplate={<p className="m-0 text-center"> </p>}
                  invalidFileSizeMessageSummary={""}
                  itemTemplate={itemTemplate}
                  invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                  chooseLabel={t("Select File")}
                  uploadOptions={{ style: { display: "none" } }}
                  cancelOptions={{ style: { display: "none" } }}
                />
                <br />
                {imageFlag && editDia && files.length > 0 && (
                  <div className="p-mt-2">
                    {files.map((file, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img src={file.objectURL} alt={file.name} width={100} />
                        <span>{file.name}</span>
                        <Button
                          type="button"
                          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                          onClick={() => {
                            setFiles([]);
                            if (refUpload.current) refUpload.current.clear();
                          }}
                        >
                          <span className="pi pi-times"></span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </SignumGeneralDialog>
      </form>
    </>
  );
};
