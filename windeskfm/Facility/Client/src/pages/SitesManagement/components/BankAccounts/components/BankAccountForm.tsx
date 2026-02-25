import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { FormInputText, FormDropdown, FormCalendar } from "@/components/FormComponents/FormField";
import { BankAccountFormData, AccountTypeFormData, AccountType, BankAccountRawData } from "../types";
import { AccountTypeForm } from "./AccountTypeForm";
import { IbanInput } from "./IbanInput";

interface BankData {
  uid: string;
  code: string;
  name: string;
  shortName: string;
}
import { useQuery, useMutation } from "@apollo/client";
import { GET_BANK_ACCOUNT_TYPES } from "@/graphql/queries/site/getBankAccountTypes.queries.general";
import { CREATE_BANK_ACCOUNT_TYPE } from "@/graphql/mutations/site/addBankAccountType.mutation.general";
import { CREATE_SITE_BANK_ACCOUNT } from "@/graphql/mutations/site/addSiteBankAccount.mutation.general";
import { UPDATE_BANK_ACCOUNT } from "@/graphql/mutations/site/updateBankAccount.mutation.general";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import banksData from "../data/banks.json";
import ClassificationsService from "../../../../../services/workorderclassifications";
import cities from "@/pages/SitesManagement/data/turkey-cities";
import { useGetBankAccountTypesQuery } from "@/graphql/queries/site/getBankAccountTypes.queries.general.hooks";

interface BankAccountFormProps {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: BankAccountFormData) => void;
  siteId: string; // Site ID'sini prop olarak alıyoruz
  isEditMode?: boolean;
  editingData?: BankAccountRawData | null; // Editing data for pre-filling form
}

export const BankAccountForm = ({
  visible,
  onHide,
  onSubmit,
  siteId,
  isEditMode = false,
  editingData,
}: BankAccountFormProps) => {
  const { t } = useTranslation(["common"]);
  const [accountTypeModalVisible, setAccountTypeModalVisible] = useState(false);
  const [isPOS, setIsPOS] = useState(false);
  const [posTypesOptions, setPosTypesOptions] = useState<any[]>([]);

  useEffect(() => {
    const defaults = getDefaultValues();

    if (isEditMode && editingData?.BankAccountType?.[0]?.name?.toLowerCase().includes("pos")) {
      setIsPOS(true);
    } else {
      setIsPOS(false);
    }

    setTimeout(() => {
      reset(defaults);
    }, 0);
  }, [isEditMode, editingData, visible]);
  const getClassificationCategory = async () => {
    await ClassificationsService.findSelectedClassification({
      label: ["POSType"],
    })
      .then((res) => {
        const types: any[] = [];
        res.data.root.children[0].children.map((item: any) => {
          types.push({ name: t(item.name), code: item.code, typeName: item.name.replace(/[-\s]/g, "") });
        });
        setPosTypesOptions(types);
      })
      .catch((err) => {
        console.log("err--------", err);
      });
  };
  useEffect(() => {
    getClassificationCategory();
  }, []);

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
  const {
    data: accountTypesData,
    loading: accountTypesLoading,
    refetch: refetchAccountTypes,
  } = useGetBankAccountTypesQuery({
    variables: {
      where: {
        isDeleted: false,
      },
    },
  });
  const [createAccountType, { loading: createAccountTypeLoading }] = useMutation(CREATE_BANK_ACCOUNT_TYPE);
  const [createBankAccount, { loading: createBankAccountLoading }] = useMutation(CREATE_SITE_BANK_ACCOUNT);
  const [updateBankAccount, { loading: updateBankAccountLoading }] = useMutation(UPDATE_BANK_ACCOUNT);
  // const {
  //   data: siteListData,
  //   loading: siteListLoading,
  //   error: siteListError,
  // } = useSiteListQuery({
  //   variables: {
  //     where: {
  //       workSpace_ALL: {
  //         referenceId: siteId || "",
  //       },
  //     },
  //   },
  // });

  // Bank options from JSON data
  const bankOptions = (banksData as BankData[]).map((bank) => ({
    name: bank.shortName, // Kullanıcı dostu kısa isim
    code: bank.uid, // Benzersiz uid kullanıyoruz
    fullName: bank.name, // Tam resmi isim
    bankCode: bank.code, // IBAN okuma için gerçek banka kodu
  }));

  // Convert account types from GraphQL to dropdown options

  const accountTypeOptions =
    accountTypesData?.bankAccountTypes?.map((type: { name?: string | null; uid: string }) => ({
      name: type.name ?? "Unknown", // Provide a default value for name
      code: type.uid,
    })) || [];

  const currencyTypeOptions = [
    { name: t("Turkish Lira"), code: "TRY" },
    { name: t("US Dollar"), code: "USD" },
    { name: t("Euro"), code: "EUR" },
    { name: t("British Pound"), code: "GBP" },
  ];

  const schema = yup.object({
    accountName: yup.string().required(t("This field is required")),
    accountNumber: yup.string().required(t("This field is required")),
    iban: yup
      .string()
      .required(t("This field is required"))
      .matches(/^TR\d{24}$/, t("Please enter a valid Turkish IBAN (TR + 24 digits)"))
      .length(26, t("Turkish IBAN must be exactly 26 characters")),
    bankName: yup.string().required(t("This field is required")),
    accountType: yup.string().required(t("This field is required")),
    currencyType: yup.string().required(t("This field is required")),
  });

  // Get default values based on edit mode
  const getDefaultValues = () => {
    if (isEditMode && editingData) {
      // Find the bank code from bankOptions (match against fullName)
      const bankOption = bankOptions.find((bank) => bank.fullName === editingData.bankName);
      return {
        accountName: editingData.accountName || "",
        accountNumber: editingData.accountNumber || "",
        iban: editingData.iban || "TR",
        bankName: bankOption?.code || "",
        accountType: editingData.BankAccountType?.[0]?.uid || "",
        currencyType: "TRY", // Default since we don't store this in current data
        branchProvince: editingData.branchCity || "",
        branchName: editingData.branchName || "",
        branchCode: editingData.branchCode || "",
        openingDate: editingData.openingDate ? new Date(editingData.openingDate) : null,
        closingDate: editingData.closingDate ? new Date(editingData.closingDate) : null,
        faxAddress: editingData.faxAddress || "",
        posType: editingData.posType ?? undefined,
        transactionFee: editingData.transactionFee ?? undefined,
        blockedDays: editingData.blockedDays ?? undefined,
        merchantNumber: editingData.merchantNumber ?? undefined,
      };
    }

    return {
      currencyType: "TRY",
      iban: "TR",
    };
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm<BankAccountFormData>({
    resolver: yupResolver(schema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    reset(getDefaultValues());
  }, [isEditMode, editingData, visible]);

  const handleFormSubmit = async (data: BankAccountFormData) => {
    try {
      const selectedBank = bankOptions.find((bank) => bank.code === data.bankName);

      if (isEditMode && editingData) {
        // Update existing bank account
        const updateInput = {
          accountName: data.accountName,
          accountNumber: data.accountNumber,
          iban: data.iban,
          bankName: selectedBank?.fullName || data.bankName,
          BankAccountType: {
            connect: {
              where: {
                node: {
                  uid: data.accountType,
                },
              },
            },
          },
          branchCity: data.branchProvince,
          branchName: data.branchName,
          branchCode: data.branchCode,
          openingDate: data.openingDate ? new Date(data.openingDate).toISOString() : null,
          closingDate: data.closingDate ? new Date(data.closingDate).toISOString() : null,
          faxAddress: data.faxAddress || null,
          posType: data.posType || null,
          transactionFee: data.transactionFee || null,
          blockedDays: data.blockedDays || null,
          merchantNumber: data.merchantNumber || null,
        };

        await updateBankAccount({
          variables: {
            where: {
              uid: editingData.uid,
            },
            update: updateInput,
          },
        });
      } else {
        // Create new bank account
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
          accountName: data.accountName,
          accountNumber: data.accountNumber,
          iban: data.iban,
          bankName: selectedBank?.fullName || data.bankName,
          BankAccountType: {
            connect: {
              where: {
                node: {
                  uid: data.accountType,
                },
              },
            },
          },
          branchCity: data.branchProvince,
          branchName: data.branchName,
          branchCode: data.branchCode,
          openingDate: data.openingDate ? new Date(data.openingDate).toISOString() : null,
          closingDate: data.closingDate ? new Date(data.closingDate).toISOString() : null,
          faxAddress: data.faxAddress || null,
          posType: data.posType || null,
          transactionFee: data.transactionFee || null,
          blockedDays: data.blockedDays || null,
          merchantNumber: data.merchantNumber || null,
          isDeleted: false,
        };

        await createBankAccount({
          variables: {
            input: [createInput],
          },
        });
      }

      onSubmit(data);
      reset();
      onHide();
    } catch (error) {
      console.error("Error saving bank account:", error);
    }
  };

  const handleAccountTypeSubmit = async (data: AccountTypeFormData) => {
    try {
      await createAccountType({
        variables: {
          input: [
            {
              name: data.name,
              description: data.description || "",
            },
          ],
        },
      });

      // Refetch account types to update the dropdown
      refetchAccountTypes();
      // setAccountTypeModalVisible(false);
    } catch (error) {
      console.error("Error creating account type:", error);
    }
  };

  return (
    <>
      <Dialog
        header={isEditMode ? t("Edit Bank Account") : t("Add Bank Account")}
        visible={visible}
        onHide={onHide}
        style={{ width: "70vw" }}
        modal
      >
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="formgrid grid">
            <FormInputText
              label={t("Account Name") + ":"}
              name="accountName"
              control={control}
              error={errors.accountName}
              required
              colSize="col-6"
            />

            <FormInputText
              label={t("Account Number") + ":"}
              name="accountNumber"
              control={control}
              error={errors.accountNumber}
              required
              colSize="col-6"
            />

            <IbanInput
              label={t("IBAN") + ":"}
              name="iban"
              control={control}
              error={errors.iban}
              required
              colSize="col-12"
              selectedBankCode={watch("bankName")}
              banksData={bankOptions}
            />

            <FormDropdown
              label={t("Bank Name") + ":"}
              name="bankName"
              control={control}
              error={errors.bankName}
              required
              options={bankOptions}
              colSize="col-6"
              placeholder={t("Select Bank")}
            />

            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Account Type") + ":"}
              </h6>
              <div className="p-inputgroup">
                <Controller
                  name="accountType"
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      value={field.value}
                      className={`p-inputtext-sm required`}
                      options={accountTypeOptions}
                      optionLabel="name"
                      optionValue="code"
                      onChange={(e: any) => {
                        field.onChange(e.value);
                        if (e.originalEvent.target?.innerText?.toLowerCase().includes("pos")) {
                          setIsPOS(true);
                        } else {
                          setIsPOS(false);
                        }
                      }}
                      placeholder={accountTypesLoading ? t("Loading...") : t("Select Account Type")}
                      style={{ width: "100%" }}
                      showClear
                      disabled={accountTypesLoading}
                    />
                  )}
                />
                <Button
                  type="button"
                  icon="pi pi-plus"
                  className="p-button-outlined"
                  onClick={() => setAccountTypeModalVisible(true)}
                  tooltip={t("Add New Account Type")}
                />
              </div>
              {errors.accountType && <p style={{ color: "red" }}>{errors.accountType.message}</p>}
            </div>

            <FormDropdown
              label={t("Currency Type") + ":"}
              name="currencyType"
              control={control}
              error={errors.currencyType}
              required
              options={currencyTypeOptions}
              colSize="col-6"
              placeholder={t("Select Currency")}
            />

            <FormDropdown
              label={t("Branch Province") + ":"}
              name="branchProvince"
              control={control}
              options={cities.map((c) => ({ name: c.city, code: c.code.toString() }))}
              colSize="col-6"
              placeholder={t("Select Province")}
            />

            <FormInputText label={t("Branch Name") + ":"} name="branchName" control={control} colSize="col-6" />

            <FormInputText label={t("Branch Code") + ":"} name="branchCode" control={control} colSize="col-6" />

            <FormCalendar label={t("Opening Date") + ":"} name="openingDate" control={control} colSize="col-6" />

            <FormCalendar label={t("Closing Date") + ":"} name="closingDate" control={control} colSize="col-6" />

            <FormInputText label={t("Fax Address") + ":"} name="faxAddress" control={control} colSize="col-12" />
            {isPOS && (
              <>
                <FormInputText
                  label={t("Virtual POS Merchant Number") + ":"}
                  name="merchantNumber"
                  control={control}
                  colSize="col-6"
                />
                <FormInputText
                  label={t("Number of Blocked Days") + ":"}
                  name="blockedDays"
                  control={control}
                  colSize="col-6"
                />
                <FormInputText
                  label={t("Transaction Fee") + ":"}
                  name="transactionFee"
                  control={control}
                  colSize="col-6"
                />
                <FormDropdown
                  label={t("POS Type") + ":"}
                  name="posType"
                  control={control}
                  options={posTypesOptions}
                  colSize="col-6"
                  placeholder={t("Select POS Type")}
                />
              </>
            )}
          </div>

          <div className="flex justify-content-end mt-3">
            <Button type="button" label={t("Cancel")} className="p-button-secondary mr-2" onClick={onHide} />
            <Button
              type="submit"
              label={isEditMode ? t("Update") : t("Add")}
              className="p-button-primary"
              loading={isEditMode ? updateBankAccountLoading : createBankAccountLoading}
            />
          </div>
        </form>
      </Dialog>

      {accountTypeModalVisible && (
        <AccountTypeForm
          visible={accountTypeModalVisible}
          onHide={() => setAccountTypeModalVisible(false)}
          onSubmit={handleAccountTypeSubmit}
          loading={createAccountTypeLoading}
          refetchAccountTypes={refetchAccountTypes}
        />
      )}
    </>
  );
};
