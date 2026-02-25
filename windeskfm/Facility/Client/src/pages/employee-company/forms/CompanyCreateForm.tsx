import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { Button } from "primereact/button";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import axios from "axios";
import env from "@env";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { useCreateEmployeeCompaniesMutation } from "@/graphql/mutations/employee/employeeCompany.mutation.general.hooks";
import { UploadAnyFile } from "@/functions/FileFunctions";

interface Params {
  editableId: string | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

const CompanyCreateForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const auth = useAppSelector((state) => state.auth);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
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

  const [createCompanyMutation, { loading: createCompanyLoading, error: createCompanyError }] =
    useCreateEmployeeCompaniesMutation();

  useEffect(() => {
    if (isEdit === false) {
      reset({
        name: "",
      });
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    if (!data?.name) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Company name is required"),
      });
      return;
    }

    try {
      let logoImageUrl = null;

      // Upload logo image if an image was selected using the Minio service
      if (selectedImage && selectedImage.startsWith('data:image')) {
        try {
          const file = base64ToFile(selectedImage, "company-logo.jpg", "image/jpeg");
          
          // Use the existing UploadAnyFile utility function
          const uploadResponse = await UploadAnyFile("company-logos", file);
          
          if (uploadResponse.data && uploadResponse.data.image_url) {
            logoImageUrl = uploadResponse.data.image_url;
          }
        } catch (error) {
          console.error('Error uploading logo image:', error);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Failed to upload logo image: ") + ((error as any).response?.data?.message || (error as any).message || 'Unknown error'),
          });
          return;
        }
      }

      // Prepare company data
      const companyData: any = {
        // uid: `company-${Date.now()}`, // Generate unique ID for the company
        name: data.name,
        isDeleted: false,
      };

      // If logo image was uploaded, create Image node and connect it
      if (logoImageUrl) {
        companyData.Logo = {
          create: {
            node: {
              labels: ["Image", "CompanyLogo"],
              canDelete: true,
              canDisplay: true,
              isActive: true,
              isDeleted: false,
              name: data.name+"-company-logo.jpg",
              url: logoImageUrl,
              key: `company-logo-${Date.now()}`
            }
          }
        };
      }

      const newCompany: any = {
        input: [companyData],
      };

      const result = await createCompanyMutation({ variables: newCompany });
      
      if (result?.data?.createCompanies?.companies && result.data.createCompanies.companies.length > 0) {
        const createdCompany = result.data.createCompanies.companies[0];
        
        handleFormSubmit && handleFormSubmit();
        handleFormClose && handleFormClose();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Company Created"),
          life: 3000,
        });

        // console.log('Company created with UID:', createdCompany.uid);
        if (logoImageUrl) {
          console.log('Logo image URL:', logoImageUrl);
        }
      }
    } catch (error: any) {
      console.error('Error creating company:', error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : (error.message || 'Unknown error'),
      });
    }
  };

  const base64ToFile = (base64: string, fileName: string, mimeType: string): File => {
    const byteString = atob(base64.split(",")[1]); // Base64 içeriğini çöz
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    return new File([uint8Array], fileName, { type: mimeType });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <form id="CompanyComponentForm">
      <SignumGeneralDialog
        title={isEdit === false ? t("Add Company") : isEdit === true ? t("Edit Company") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "50vw", minWidth: "40vw", minHeight: "20vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createCompanyLoading}
      >
        {createCompanyLoading ? (
          <div className="form-spinner h-auto">
            <ProgressSpinner />
          </div>
        ) : (
          <div className="grid">
            <div className="col-12 lg:col-4">
              <div className="grid formgrid p-fluid image-upload-wrapper" id="CompanyComponentFormLogoBox">
                <div className="field col-12 sm:col-12 md:col-12 lg:col-12 image-upload-container">
                  {selectedImage ? (
                    <img 
                      src={selectedImage} 
                      alt="Company Logo" 
                      style={{
                        width: "100%",
                        height: "200px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "2px dashed #ccc"
                      }}
                    />
                  ) : (
                    <label 
                      htmlFor="file-upload" 
                      style={{
                        width: "100%",
                        height: "200px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px dashed #ccc",
                        borderRadius: "8px",
                        cursor: "pointer",
                        backgroundColor: "#f9f9f9",
                        flexDirection: "column"
                      }}
                    >
                      <i className="pi pi-plus" style={{ fontSize: "2rem", marginBottom: "0.5rem" }}></i>
                      <span>{t("Upload Logo")}</span>
                    </label>
                  )}
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                  />
                </div>
                {selectedImage && (
                  <Button
                    className="mt-2"
                    label={t("Remove Logo")}
                    severity="danger"
                    text
                    onClick={() => setSelectedImage(null)}
                  />
                )}
              </div>
            </div>

            <div className="col-12 lg:col-8">
              <div className="grid formgrid p-fluid">
                <div className="field col-12">
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "0.5em" }}
                    id="CompanyComponentFormNameTitle"
                  >
                    {t("Company Name")} *
                  </h5>
                  <InputText
                    id="CompanyComponentFormNameInputText"
                    autoComplete="off"
                    {...register("name")}
                    style={{ width: "100%" }}
                    defaultValue={data?.name || ""}
                    className="required"
                    placeholder={t("Enter company name")}
                  />
                  <p style={{ color: "red" }} id="CompanyComponentFormNameErrorMsg">
                    {errors.name?.message}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </SignumGeneralDialog>
    </form>
  );
};

export default CompanyCreateForm;