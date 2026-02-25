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
import { useEmployeeCompaniesLazyQuery } from "@/graphql/queries/employee/company.queries.general.hooks";
import { EmployeeCompaniesQuery } from "@/graphql/types/employee.generalTypes";
import { UploadAnyFile } from "@/functions/FileFunctions";
import { useUpdateEmployeeCompaniesMutation } from "@/graphql/mutations/employee/employeeCompany.mutation.general.hooks";

interface Params {
  editableId: string | undefined | null;
  handleFormClose?: () => void;
  handleFormEdit?: () => void;
}

const CompanyEditForm = ({ editableId, handleFormClose, handleFormEdit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<EmployeeCompaniesQuery["companies"][0] | null>(null);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
  });

  const [fetchCompany, { loading: fetchLoading }] = useEmployeeCompaniesLazyQuery({
    notifyOnNetworkStatusChange: true,
  });

  const [updateCompany, { loading: updateLoading }] = useUpdateEmployeeCompaniesMutation();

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

  useEffect(() => {
    if (editableId) {
      fetchCompany({
        variables: {
          where: {
            isDeleted: false,
            uid: editableId,
          },
        },
      }).then((res) => {
        const company = res?.data?.companies?.[0];
        if (company) {
          setData(company);
          setValue("name", company.name || "");
          if (company.Logo?.url) {
            setSelectedImage(company.Logo.url);
          }
        }
      });
    }
  }, [editableId, setValue, fetchCompany]);

  const onSubmit = async (formData: any) => {
    if (!editableId) return;

    setLoading(true);
    try {
      let logoImageUrl = null;

      // Upload logo image if an image was selected and it's different from the existing one
      if (selectedImage && selectedImage !== data?.Logo?.url && selectedImage.startsWith('data:image')) {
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
          setLoading(false);
          return;
        }
      }

      // Prepare company update data
      const updateData: any = {
        name: formData.name,
      };

      // If logo image was uploaded, update the Logo relationship
      if (logoImageUrl) {
        updateData.Logo = {
          create: {
            node: {
              canDelete: true,
              canDisplay: true,
              isActive: true,
              isDeleted: false,
              name: "company-logo.jpg",
              url: logoImageUrl,
              key: `company-logo-${Date.now()}`
            }
          }
        };
      }

      const result = await updateCompany({
        variables: {
          where: { uid: editableId },
          update: updateData
        }
      });

      if (result?.data?.updateCompanies?.companies && result.data.updateCompanies.companies.length > 0) {
        handleFormEdit && handleFormEdit();
        handleFormClose && handleFormClose();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Company Updated"),
          life: 3000,
        });

        console.log('Company updated with UID:', editableId);
        if (logoImageUrl) {
          console.log('New logo image URL:', logoImageUrl);
        }
      }
    } catch (error: any) {
      console.error('Error updating company:', error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : (error.message || 'Unknown error'),
      });
    }
    setLoading(false);
  };

  const base64ToFile = (base64: string, fileName: string, mimeType: string): File => {
    const byteString = atob(base64.split(",")[1]);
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
    <form id="CompanyEditComponentForm">
      <SignumGeneralDialog
        title={t("Edit Company")}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "50vw", minWidth: "40vw", minHeight: "20vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loading || fetchLoading || updateLoading}
      >
        {fetchLoading || loading ? (
          <div className="form-spinner h-auto">
            <ProgressSpinner />
          </div>
        ) : (
          <div className="grid">
            <div className="col-12 lg:col-4">
              <div className="grid formgrid p-fluid image-upload-wrapper" id="CompanyEditComponentFormLogoBox">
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
                      htmlFor="file-upload-edit" 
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
                    id="file-upload-edit"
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
                    id="CompanyEditComponentFormNameTitle"
                  >
                    {t("Company Name")} *
                  </h5>
                  <InputText
                    id="CompanyEditComponentFormNameInputText"
                    autoComplete="off"
                    {...register("name")}
                    style={{ width: "100%" }}
                    className="required"
                    placeholder={t("Enter company name")}
                  />
                  <p style={{ color: "red" }} id="CompanyEditComponentFormNameErrorMsg">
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

export default CompanyEditForm;