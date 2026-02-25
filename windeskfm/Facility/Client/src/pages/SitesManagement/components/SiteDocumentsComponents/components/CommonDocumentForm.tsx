import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useParams } from "react-router-dom";
import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { Toast } from "primereact/toast";
import CommonFileUpload from "@/components/FileUpload/CommonFileUpload/CommonFileUpload";
import { DocumentTypes, DocumentTabConfig, DocumentFormField } from "../types/DocumentTypes";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import axios from "axios";
import { gql, useApolloClient } from "@apollo/client";

interface CommonDocumentFormProps {
  visible: boolean;
  onHide: () => void;
  onSubmit: (result: { isEdit: boolean }) => void;
  config: DocumentTabConfig;
  isEditMode?: boolean;
  editingData?: any;
  toastRef?: React.RefObject<Toast>;
}

interface FormData {
  [key: string]: any;
}

export const CommonDocumentForm: React.FC<CommonDocumentFormProps> = ({
  visible,
  onHide,
  onSubmit,
  config,
  isEditMode = false,
  editingData,
  toastRef,
}) => {
  const { t } = useTranslation(["common"]);
  const params = useParams();
  const siteId = params.id || "";
  const auth = useAppSelector((state) => state.auth);
  const [token] = useState(auth.auth.token);

  // File upload state
  const [files, setFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const apollo = useApolloClient();

  // Memoize existing document to prevent unnecessary re-renders
  const existingDocsMemo = useMemo(() => {
    if (!editingData) return [];

    // Convert editingData to file-like object for display
    const fileObj: any = {
      name: editingData.name,
      url: editingData.url,
      objectURL: editingData.url,
      type: editingData.type || "application/octet-stream",
      size: editingData.size || 0,
      isExisting: true,
      ...editingData,
    };

    return [fileObj];
  }, [editingData]);

  // Get site data
  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListError,
  } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  // Build validation schema dynamically from config
  const buildValidationSchema = () => {
    const schemaObject: { [key: string]: any } = {};

    config.additionalFields?.forEach((field: DocumentFormField) => {
      let fieldValidation = yup.string();

      if (field.required) {
        fieldValidation = fieldValidation.required(t("This field is required"));
      }

      if (field.maxLength) {
        fieldValidation = fieldValidation.max(
          field.maxLength,
          t(`This field accepts max ${field.maxLength} characters`),
        );
      }

      if (field.type === "number") {
        fieldValidation = yup.number() as any;
        if (field.required) {
          fieldValidation = fieldValidation.required(t("This field is required"));
        }
      }

      if (field.type === "date") {
        fieldValidation = yup.date().nullable() as any;
        if (field.required) {
          fieldValidation = fieldValidation.required(t("This field is required"));
        }
      }

      schemaObject[field.name] = fieldValidation;
    });

    return yup.object(schemaObject);
  };

  // Get default values for form
  const getDefaultValues = (): FormData => {
    const defaultValues: FormData = {};

    if (isEditMode && editingData) {
      config.additionalFields?.forEach((field: DocumentFormField) => {
        if (field.type === "date" && editingData[field.name]) {
          defaultValues[field.name] = new Date(editingData[field.name]);
        } else {
          defaultValues[field.name] = editingData[field.name] || "";
        }
      });
      defaultValues.documents = editingData.Document || [];
    } else {
      config.additionalFields?.forEach((field: DocumentFormField) => {
        defaultValues[field.name] = field.type === "date" ? null : "";
      });
      defaultValues.documents = [];
    }

    return defaultValues;
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(buildValidationSchema()),
    defaultValues: getDefaultValues(),
  });

  // Reset form when editing data changes
  useEffect(() => {
    reset(getDefaultValues());
  }, [isEditMode, editingData, visible]);

  // Form submission
  const handleFormSubmit = async (data: FormData) => {
    try {
      setIsUploading(true);

      // Format dates for submission
      const formattedData = { ...data };
      config.additionalFields?.forEach((field: DocumentFormField) => {
        if (field.type === "date" && formattedData[field.name]) {
          const date = new Date(formattedData[field.name]);
          formattedData[field.name] = date.toISOString().slice(0, 19);
        }
      });

      if (isEditMode && editingData) {
        // Edit mode: if a new file is selected, replace existing one (delete then create). If not, update metadata only.
        const docUid = editingData?.uid;

        if (files.length > 0) {
          // 2) Upload exactly one new file
          const uploadConfig = {
            headers: {
              "content-type": "multipart/form-data",
              Authorization: "Bearer " + token,
            },
          };
          console.log("-----> file to upload:", formattedData);
          const file = files[0];
          const formData = new FormData();
          formData.append("files", file);
          formData.append("name", formattedData.name || file.name);
          formData.append("description", formattedData.description || config.description || "Document");
          formData.append("type", config.documentType);
          formData.append("siteUid", siteListData?.sites[0]?.uid || "");
          formData.append("uploadedBy", auth.auth.firstName + " " + auth.auth.lastName || "");
          formData.append("docUid", docUid || "");

          await axios.post(config.uploadEndpoint, formData, uploadConfig);

          toastRef?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t(`${config.title} updated successfully`),
            life: 3000,
          });
          onSubmit({ isEdit: true });
        } else {
        }
      } else {
        // Create new document - handle file uploads directly
        if (files.length > 0) {
          const uploadConfig = {
            headers: {
              "content-type": "multipart/form-data",
              Authorization: "Bearer " + token,
            },
          };

          for (const file of files) {
            const formData = new FormData();
            formData.append("files", file);
            formData.append("name", formattedData.name || file.name);
            formData.append("description", formattedData.description || config.description || "Document");
            formData.append("type", config.documentType);
            formData.append("siteUid", siteListData?.sites[0]?.uid || "");
            formData.append("uploadedBy", auth.auth.firstName + " " + auth.auth.lastName || "");

            const response = await axios.post(config.uploadEndpoint, formData, uploadConfig);
            console.log("Uploaded:", file.name, response.data);
          }

          toastRef?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t(`${config.title} created successfully`),
            life: 3000,
          });
          onSubmit({ isEdit: false });
        } else {
          toastRef?.current?.show({
            severity: "warn",
            summary: t("Warning"),
            detail: t("Please select at least one file to upload."),
            life: 3000,
          });
          setIsUploading(false);
          return;
        }
      }

      reset();
      setFiles([]);
      onHide();
    } catch (error) {
      console.error("Error saving document:", error);
      toastRef?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("An error occurred while saving the document."),
        life: 3000,
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Render form field based on type
  const renderFormField = (field: DocumentFormField) => {
    const { name, label, type, required, options, placeholder, maxLength, rows } = field;
    const error = errors[name];

    switch (type) {
      case "text":
        return (
          <div className="field col-12" key={name}>
            <label htmlFor={name} className={`block mb-2 font-medium ${required ? "required" : ""}`}>
              {t(label)} {required && "*"}
            </label>
            <Controller
              name={name}
              control={control}
              render={({ field: controllerField }) => (
                <InputText
                  {...controllerField}
                  id={name}
                  // placeholder={t(placeholder || `Enter ${label.toLowerCase()}`)}
                  className={`w-full ${error ? "p-invalid" : ""}`}
                  maxLength={maxLength}
                  disabled={isUploading}
                />
              )}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );

      case "textarea":
        return (
          <div className="field col-12" key={name}>
            <label htmlFor={name} className={`block mb-2 font-medium ${required ? "required" : ""}`}>
              {t(label)} {required && "*"}
            </label>
            <Controller
              name={name}
              control={control}
              render={({ field: controllerField }) => (
                <InputTextarea
                  {...controllerField}
                  id={name}
                  // placeholder={t(placeholder || `Enter ${label.toLowerCase()}`)}
                  className={`w-full ${error ? "p-invalid" : ""}`}
                  rows={rows || 3}
                  disabled={isUploading}
                />
              )}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );

      case "date":
        return (
          <div className="field col-12" key={name}>
            <label htmlFor={name} className={`block mb-2 font-medium ${required ? "required" : ""}`}>
              {t(label)} {required && "*"}
            </label>
            <Controller
              name={name}
              control={control}
              render={({ field: controllerField }) => (
                <Calendar
                  {...controllerField}
                  id={name}
                  placeholder={t(placeholder || `Select ${label.toLowerCase()}`)}
                  className={`w-full ${error ? "p-invalid" : ""}`}
                  showIcon
                  disabled={isUploading}
                />
              )}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );

      case "dropdown":
        return (
          <div className="field col-12" key={name}>
            <label htmlFor={name} className={`block mb-2 font-medium ${required ? "required" : ""}`}>
              {t(label)} {required && "*"}
            </label>
            <Controller
              name={name}
              control={control}
              render={({ field: controllerField }) => (
                <Dropdown
                  {...controllerField}
                  id={name}
                  options={options || []}
                  optionLabel="name"
                  optionValue="code"
                  placeholder={t(placeholder || `Select ${label.toLowerCase()}`)}
                  className={`w-full ${error ? "p-invalid" : ""}`}
                  disabled={isUploading}
                />
              )}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );

      case "number":
        return (
          <div className="field col-12" key={name}>
            <label htmlFor={name} className={`block mb-2 font-medium ${required ? "required" : ""}`}>
              {t(label)} {required && "*"}
            </label>
            <Controller
              name={name}
              control={control}
              render={({ field: controllerField }) => (
                <InputNumber
                  {...controllerField}
                  id={name}
                  placeholder={t(placeholder || `Enter ${label.toLowerCase()}`)}
                  className={`w-full ${error ? "p-invalid" : ""}`}
                  disabled={isUploading}
                />
              )}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
          </div>
        );

      default:
        return null;
    }
  };

  // Clear files when switching modes; existing files will be handled by CommonFileUpload
  useEffect(() => {
    if (!isEditMode) {
      setFiles([]);
    }
  }, [isEditMode]);

  return (
    <SignumGeneralDialog
      title={isEditMode ? t(config.editButtonText) : t(config.addButtonText)}
      show={visible}
      handleFormClose={onHide}
      dialogStyle={{ width: "60vw" }}
      handleSubmit={handleSubmit(handleFormSubmit)}
      submitButtonLoading={isUploading}
    >
      <form>
        <div className="formgrid grid">
          {/* Document Information Section */}
          <div className="col-12">
            <div className="card mb-3">
              <h6 className="mb-3">{t("Document Information")}</h6>
              <div className="formgrid grid">{config.additionalFields?.map(renderFormField)}</div>
            </div>
          </div>

          {/* File Upload Section */}
          <div className="col-12">
            <CommonFileUpload
              files={files}
              setFiles={setFiles}
              title={`${config.title}`}
              maxFileSize={config.maxFileSize || 10000000}
              acceptedTypes={config.acceptedFileTypes || "/*"}
              multiple={!isEditMode}
              type={config.documentType}
              description={config.description || "Document"}
              uploadEndpoint={config.uploadEndpoint}
              disabled={isUploading}
              editMode={isEditMode}
              existingDocuments={existingDocsMemo}
            />
          </div>
        </div>
      </form>
    </SignumGeneralDialog>
  );
};

export default CommonDocumentForm;
