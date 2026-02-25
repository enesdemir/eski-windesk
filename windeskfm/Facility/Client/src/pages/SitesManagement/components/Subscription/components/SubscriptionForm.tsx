import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import {
  FormInputText,
  FormDropdown,
  FormCalendar,
  FormTextarea,
  FormRadioGroup,
} from "@/components/FormComponents/FormField";
import DocumentUploadComponent from "@/components/FileUpload/DocumentUpload/DocumentUpload";
import { SubscriptionFormData } from "../types";
import { useQuery, useMutation } from "@apollo/client";
import { ADD_SITE_SUBSCRIPTION } from "@/graphql/mutations/site/addSiteSubscription.mutation.general";
import { UPDATe_SITE_SUBSCRIPTION } from "@/graphql/mutations/site/updateSiteSubscription.mutation.general";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { useBuildingsList } from "@/hooks/useBuildingsList";
import { useGetBankAccountsQuery } from "@/graphql/queries/site/getBankAccounts.queries.general.hooks";
import { Toast } from "primereact/toast";
import { FileUpload } from "primereact/fileupload";
import { SignumGeneralDialog } from "@components/SignumComponents";
import axios from "axios";
import { useAppSelector } from "@/app/hook";
import {
  useGetBlockQuery,
  useGetBuildingsQuery,
} from "@/graphql/queries/facility/facilityStructure.queries.general.hooks";
import { disconnect } from "process";

interface SubscriptionFormProps {
  visible: boolean;
  onHide: () => void;
  onSubmit: (result: { isEdit: boolean }) => void;
  siteId: string;
  isEditMode?: boolean;
  editingData?: any;
  toastRef?: React.RefObject<Toast>;
}

export const SubscriptionForm = ({
  visible,
  onHide,
  onSubmit,
  siteId,
  isEditMode = false,
  editingData,
  toastRef,
}: SubscriptionFormProps) => {
  const { t } = useTranslation(["common"]);

  const [files, setFiles] = useState<any[]>([]);

  const auth = useAppSelector((state) => state.auth);

  const [token, setToken] = useState(auth.auth.token);

  const [blockOptions, setBlockOptions] = useState<{ name: string; code: string }[]>([]);

  const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"] as const;
  const imageExtensions = ["jpeg", "jpg", "png"] as const;

  function getFileExtension(file: any, key: "name"): string | undefined {
    return file[key]?.split(".").pop();
  }
  function isDocument(file: any): boolean {
    return documentExtensions.includes(getFileExtension(file, "name") as any);
  }
  function getImageSrc(file: any): string {
    const fileExt = getFileExtension(file, "name");
    if (imageExtensions.includes(fileExt as any)) {
      return file.objectURL ?? "/documentIcons/null-doc.png";
    }
    return "/documentIcons/null-doc.png";
  }
  function removeFile(rfile: any) {
    setFiles(files.filter((file: any) => file.name !== rfile.name));
  }

  // Fetch buildings data
  const { buildingOptions, loading: buildingsLoading, error: buildingsError } = useBuildingsList();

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

  // Fetch bank accounts for the current site
  const {
    data: bankAccountsData,
    loading: bankAccountsLoading,
    error: bankAccountsError,
  } = useGetBankAccountsQuery({
    variables: {
      where: {
        isDeleted: false,
        Site_ALL: {
          uid: siteListData?.sites[0]?.uid,
        },
      },
    },
    skip: !siteListData?.sites[0]?.uid,
  });

  // GraphQL mutations
  const [createSubscription, { loading: createSubscriptionLoading }] = useMutation(ADD_SITE_SUBSCRIPTION);
  const [updateSubscription, { loading: updateSubscriptionLoading }] = useMutation(UPDATe_SITE_SUBSCRIPTION);

  // Dropdown options
  const typeOptions = [
    { name: t("Electricity"), code: "electricity" },
    { name: t("Water"), code: "water" },
    { name: t("Natural Gas"), code: "natural_gas" },
    { name: t("Telecommunication"), code: "telecommunication" },
    { name: t("Other"), code: "other" },
  ];

  const institutionOptions = [
    { name: t("Istanbul Electric"), code: "istanbul_elektrik" },
    { name: t("ISKI"), code: "iski" },
    { name: t("IGDAS"), code: "igdas" },
  ];

  const subscriptionOwnerOptions = [
    { name: t("Lot Parcel"), code: "building" },
    { name: t("Block"), code: "block" },
    { name: t("Administrative Office"), code: "administrative_office" },
  ];

  // Building options - use real building data
  const formattedBuildingOptions =
    buildingOptions.length > 0 ? buildingOptions : [{ name: t("No buildings available"), code: "", disabled: true }];

  // Prepare bank account options from API
  const bankAccountOptions =
    bankAccountsData?.bankAccounts?.map((acc: any) => ({
      name: `${acc.bankName} - ${acc.accountDescription || acc.accountName || acc.accountNumber}`,
      code: acc.id,
    })) || [];

  const schema = yup.object({
    type: yup.string().required(t("This field is required")),
    institution: yup.string().required(t("This field is required")),
    subscriptionOwner: yup.string().required(t("This field is required")),
    subscriptionStartDate: yup.date().nullable().required(t("This field is required")),
  });

  // Get default values based on edit mode
  const getDefaultValues = () => {
    if (isEditMode && editingData) {
      return {
        type: editingData.type || "",
        institution: editingData.institution || "",
        subscriptionOwner: editingData.subscriptionOwner || "",
        building: editingData.VirtualBuilding.referenceId || "",
        block: editingData.block || "",
        description: editingData.description || "",
        operationNumber: editingData.operationNumber || "",
        customerNumber: editingData.customerNumber || "",
        contractNumber: editingData.contractNumber || "",
        installationNumber: editingData.installationNumber || "",
        meterNumber: editingData.meterNumber || "",
        subscriberNumber: editingData.subscriberNumber || "",
        subscriptionStartDate: editingData.subscriptionStartDate ? new Date(editingData.subscriptionStartDate) : null,
        subscriptionEndDate: editingData.subscriptionEndDate ? new Date(editingData.subscriptionEndDate) : null,
        automaticPaymentBankAccount: editingData.automaticPaymentBankAccount || "",
        documents: editingData.Document || [],
      };
    }

    return {
      documents: [],
    };
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    resetField,
    watch,
  } = useForm<SubscriptionFormData>({
    resolver: yupResolver(schema),
    defaultValues: getDefaultValues(),
  });

  const building = watch("building");

  const {
    data: blockData,
    loading: blockLoading,
    error: blockError,
  } = useGetBlockQuery({
    skip: !building,
    variables: {
      where: {
        buildingOfBlock_SOME: {
          key: building || "",
        },
      },
    },
  });

  useEffect(() => {
    if (blockData?.blocks) {
      const mappedBlocks = blockData.blocks.map((block: any) => ({
        name: block.name,
        code: block.key || block.id,
      }));
      setBlockOptions(mappedBlocks);
    } else {
      setBlockOptions([]);
    }
  }, [blockData]);

  const subscriptionOwnerValue = watch("subscriptionOwner");

  useEffect(() => {
    if (subscriptionOwnerValue === "building") {
      resetField("block");
    }
  }, [subscriptionOwnerValue]);

  // Reset form with new values when editingData changes
  useEffect(() => {
    reset(getDefaultValues());
  }, [isEditMode, editingData, visible]);

  const handleUpload = async (subscriptionUid: string) => {
    try {
      const config = {
        headers: {
          "content-type": "multipart/form-data",
          Authorization: "Bearer " + token,
        },
      };
      for (const file of files) {
        const formData = new FormData();
        formData.append("files", file);
        formData.append("name", file.name);
        formData.append("description", "null");
        formData.append("type", "OTHER");
        formData.append("subscriptionUid", subscriptionUid);

        const response = await axios.post(
          `${process.env.VITE_API_SITE}document/createDocumentWithUpload`,
          formData,
          config,
        );
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const handleFormSubmit = async (data: SubscriptionFormData) => {
    try {
      // Format dates to LocalDateTime format (YYYY-MM-DDTHH:mm:ss)
      const formatToLocalDateTime = (date: Date | null): string | null => {
        if (!date) return null;
        // Convert to LocalDateTime format without timezone
        const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return localDate.toISOString().slice(0, 19);
      };

      if (isEditMode && editingData) {
        const updateInput = {
          type: data.type,
          institution: data.institution,
          subscriptionOwner: data.subscriptionOwner,
          description: data.description,
          operationNumber: data.operationNumber,
          customerNumber: data.customerNumber,
          contractNumber: data.contractNumber,
          installationNumber: data.installationNumber,
          subscriberNumber: data.subscriberNumber,
          subscriptionStartDate: formatToLocalDateTime(data.subscriptionStartDate),
          subscriptionEndDate: formatToLocalDateTime(data.subscriptionEndDate),
          automaticPaymentBankAccount: data.automaticPaymentBankAccount,
          block: data.block,
          Document: [
            {
              disconnect: [
                {
                  where: {
                    node: {
                      NOT: {
                        uid: null,
                      },
                    },
                  },
                },
              ],
            },
          ],
          VirtualBuilding: {
            disconnect: {
              where: {
                node: {
                  NOT: {
                    referenceId: null,
                  },
                },
              },
            },
            create: {
              node: {
                referenceId: data.building,
              },
            },
          },
        };

        const status = await updateSubscription({
          variables: {
            where: {
              uid: editingData.uid,
            },
            update: updateInput,
          },
        });
        if (status.errors) {
          throw new Error(status.errors[0]?.message);
        }

        const subscriptionUid = status.data?.updateSiteSubscriptions?.siteSubscriptions?.[0]?.uid;

        if (subscriptionUid && files.length > 0) {
          await handleUpload(subscriptionUid);
        }
        toastRef?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Subscription updated successfully"),
          life: 3000,
        });
        onSubmit({ isEdit: true });
      } else {
        // Create new subscription
        const createInput = {
          Site: {
            connect: {
              where: {
                node: {
                  uid: siteListData?.sites[0]?.uid,
                },
              },
            },
          },
          type: data.type,
          institution: data.institution,
          subscriptionOwner: data.subscriptionOwner,
          description: data.description,
          operationNumber: data.operationNumber,
          customerNumber: data.customerNumber,
          contractNumber: data.contractNumber,
          installationNumber: data.installationNumber,
          subscriberNumber: data.subscriberNumber,
          subscriptionStartDate: formatToLocalDateTime(data.subscriptionStartDate),
          subscriptionEndDate: formatToLocalDateTime(data.subscriptionEndDate),
          automaticPaymentBankAccount: data.automaticPaymentBankAccount,
          isDeleted: false,
          block: data.block,
          VirtualBuilding: {
            create: {
              node: {
                referenceId: data.building || "default_reference_id",
              },
            },
          },
        };

        const status = await createSubscription({
          variables: {
            input: [createInput],
          },
        });
        if (status.errors) {
          throw new Error(status.errors[0]?.message);
        }

        const subscriptionUid = status.data?.createSiteSubscriptions?.siteSubscriptions?.[0]?.uid;

        if (subscriptionUid && files.length > 0) {
          await handleUpload(subscriptionUid);
        }

        toastRef?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Subscription created successfully"),
          life: 3000,
        });
        onSubmit({ isEdit: false });
      }

      reset();
      onHide();
    } catch (error) {
      console.error("Error saving subscription:", error);
      toastRef?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("An error occurred while saving the subscription."),
        life: 3000,
      });
    }
  };

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;
    return null;
  };
  async function convertToFile(doc) {
    const res = await fetch(doc.url);
    const blob = await res.blob();
    return new File([blob], doc.name, { type: blob.type });
  }
  useEffect(() => {
    setFiles([]);
    if (isEditMode && editingData) {
      //setFiles(editingData.Document || []);
      Promise.all(editingData.Document.map((d: any) => (d instanceof File ? d : convertToFile(d)))).then((files) =>
        setFiles(files),
      );
    }
  }, [isEditMode]);

  return (
    <SignumGeneralDialog
      title={isEditMode ? t("Edit Subscription") : t("Add Subscription")}
      show={visible}
      handleFormClose={onHide}
      dialogStyle={{ width: "60vw" }}
      handleSubmit={handleSubmit(handleFormSubmit)}
      submitButtonLoading={isEditMode ? updateSubscriptionLoading : createSubscriptionLoading}
    >
      <form>
        <div className="formgrid grid">
          {/* Left Column */}
          <div className="col-6">
            <FormDropdown
              label={t("Account Holder")}
              name="subscriptionOwner"
              control={control}
              error={errors.subscriptionOwner}
              required
              options={subscriptionOwnerOptions}
              colSize="col-12"
              placeholder={t("Select Account Holder")}
            />

            <FormDropdown
              label={t("Lot Parcel")}
              name="building"
              control={control}
              options={formattedBuildingOptions}
              colSize="col-12"
              placeholder={buildingsLoading ? t("Loading...") : t("Select Lot Parcel")}
              disabled={buildingsLoading || !!buildingsError}
            />
            {subscriptionOwnerValue !== "building" && (
              <>
                <FormDropdown
                  label={t("Block")}
                  name="block"
                  control={control}
                  options={blockOptions}
                  colSize="col-12"
                  placeholder={t("Select Block")}
                />
              </>
            )}

            {/* Subscription Type as Dropdown */}
            <FormDropdown
              label={t("Subscription Type")}
              name="type"
              control={control}
              error={errors.type}
              required
              options={typeOptions}
              colSize="col-12"
              placeholder={t("Select Subscription Type")}
            />

            <FormInputText label={t("Customer Number")} name="customerNumber" control={control} colSize="col-12" />

            <FormInputText label={t("Contract Number")} name="contractNumber" control={control} colSize="col-12" />

            <FormInputText
              label={t("Installation Number")}
              name="installationNumber"
              control={control}
              colSize="col-12"
            />

            <FormInputText label={t("Meter Number")} name="meterNumber" control={control} colSize="col-12" />

            <FormInputText
              label={t("Account Holder Number")}
              name="subscriberNumber"
              control={control}
              colSize="col-12"
            />
          </div>

          {/* Right Column */}

          <div className="col-6">
            <FormDropdown
              label={t("Service Provider")}
              name="institution"
              control={control}
              error={errors.institution}
              required
              options={institutionOptions}
              colSize="col-12"
              placeholder={t("Select Service Provider")}
            />

            <FormInputText
              label={t("Service Provider Number")}
              name="operationNumber"
              control={control}
              colSize="col-12"
            />
            <FormCalendar
              label={t("Subscription Start Date")}
              name="subscriptionStartDate"
              control={control}
              error={errors.subscriptionStartDate}
              required
              colSize="col-12"
            />

            <FormCalendar
              label={t("Subscription End Date")}
              name="subscriptionEndDate"
              control={control}
              colSize="col-12"
            />

            <FormDropdown
              label={t("Auto Debit Account")}
              name="automaticPaymentBankAccount"
              control={control}
              options={bankAccountOptions}
              colSize="col-12"
              placeholder={
                bankAccountsLoading
                  ? t("Loading...")
                  : bankAccountsError
                    ? t("No bank accounts available")
                    : t("Select Bank Account")
              }
              disabled={bankAccountsLoading || !!bankAccountsError}
            />

            {/* Subscription Documents Section */}
            <div className="field col-12 maintenance-file-upload-div pt-3">
              <div className="card">
                <h6 style={{ marginBottom: "0.5em" }}>{t("Subscription Documents")}</h6>
                <FileUpload
                  maxFileSize={10000000}
                  customUpload={true}
                  onSelect={(e: any) => {
                    for (let i = 0; i < e.originalEvent.target.files.length; i++) {
                      const selectedFile = e.originalEvent.target.files[i];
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
                  invalidFileSizeMessageSummary={""}
                  itemTemplate={itemTemplate}
                  invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                />
                {files.map((file: any, f: any) => (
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
                ))}
              </div>
            </div>
          </div>
        </div>
      </form>
    </SignumGeneralDialog>
  );
};
