import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button } from "primereact/button";
import { useUpdateCompaniesMutation } from "@/graphql/queries/site/updateCompany.queries.general.hooks";
import { useCompaniesQuery } from "@/graphql/queries/site/company.queries.general.hooks";
import { FormCalendar, FormDropdown, FormInputText } from "@/components/FormComponents/FormField";
import { BankAccountFormData } from "@/pages/SitesManagement/components/BankAccounts/types";
import { useGetBankAccountTypesQuery } from "@/graphql/queries/site/getBankAccountTypes.queries.general.hooks";
import { IbanInput } from "@/pages/SitesManagement/components/BankAccounts/components/IbanInput";
import cities from "@/pages/SitesManagement/data/turkey-cities";
import banksData from "../../SitesManagement/components/BankAccounts/data/banks.json";
import ClassificationsService from "../../../services/workorderclassifications";
import { AccountTypeForm } from "@/pages/SitesManagement/components/BankAccounts/components/AccountTypeForm";
import { useMutation } from "@apollo/client";
import { CREATE_BANK_ACCOUNT_TYPE } from "@/graphql/mutations/site/addBankAccountType.mutation.general";
import { Dialog } from "primereact/dialog";
import { SignumGeneralDialog } from "@/components/SignumComponents";

interface Params {
  companyUid: null | any;
  bankAccountUid: null | any;
  editDia: boolean;
  addDia: boolean;
  setEditDia: (value: boolean) => void;
  setAddDia: (value: boolean) => void;
  refetch: () => void;
}
interface BankData {
  uid: string;
  code: string;
  name: string;
  shortName: string;
}

export const CompanyBankAccount = ({
  companyUid,
  bankAccountUid,
  editDia,
  addDia,
  setEditDia,
  setAddDia,
  refetch,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [isPOS, setIsPOS] = useState(false);
  const [posTypesOptions, setPosTypesOptions] = useState<any[]>([]);
  const [data, setData] = useState<any>();
  const [accountTypeModalVisible, setAccountTypeModalVisible] = useState(false);

  const [createAccountType, { loading: createAccountTypeLoading }] = useMutation(CREATE_BANK_ACCOUNT_TYPE);

  const handleAccountTypeSubmit = async (data: any) => {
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
      }).then((res) => {
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Account type created successfully"),
          life: 3000,
        });
      });
    } catch (error) {
      console.error("Error creating account type:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to create account type"),
        life: 3000,
      });
    }
  };

  const getClassificationCategory = async () => {
    await ClassificationsService.findSelectedClassification({
      label: ["POSType"],
    })
      .then((res: any) => {
        const types: any[] = [];
        res.data.root.children[0].children.map((item: any) => {
          types.push({ name: t(item.name), code: item.code, typeName: item.name.replace(/[-\s]/g, "") });
        });
        setPosTypesOptions(types);
      })
      .catch((err: any) => {
        console.log("err--------", err);
      });
  };
  useEffect(() => {
    getClassificationCategory();
  }, []);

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

  const bankOptions = (banksData as BankData[]).map((bank) => ({
    name: bank.shortName,
    code: bank.uid,
    fullName: bank.name,
    bankCode: bank.code,
  }));

  const accountTypeOptions =
    accountTypesData?.bankAccountTypes?.map((type: { name?: string | null; uid: string }) => ({
      name: type.name ?? "Unknown",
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

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm<BankAccountFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      ...data,
    },
  });

  const {
    data: selectedItem,
    loading: selectedItemLoading,
    error,
  } = useCompaniesQuery({
    variables: {
      where: { uid: companyUid || "" },
      bankAccountWhere2: { uid: bankAccountUid || "", isDeleted: false },
    },
  });
  const [
    updateCompaniesMutation,
    { data: updatedCompanyData, loading: updatedCompanyLoading, error: updatedCompanyError },
  ] = useUpdateCompaniesMutation();

  useEffect(() => {
    setData(selectedItem?.companies[0]);
  }, [selectedItem]);

  useEffect(() => {
    const companyBankAccount = selectedItem?.companies?.[0].BankAccount[0];
    if (companyBankAccount) {
      if (companyBankAccount.BankAccountType?.[0]?.name?.toLowerCase().includes("pos")) {
        setIsPOS(true);
      }
      reset({
        accountName: companyBankAccount.accountName || "",
        accountNumber: companyBankAccount.accountNumber || "",
        iban: companyBankAccount.iban || "",
        bankName: companyBankAccount.bankName || "",
        accountType: companyBankAccount.BankAccountType?.[0].uid || "",
        currencyType: "TRY",
        branchProvince: companyBankAccount.branchCity || "",
        branchName: companyBankAccount.branchName || "",
        branchCode: companyBankAccount.branchCode || "",
        openingDate: companyBankAccount.openingDate ? new Date(companyBankAccount.openingDate) : null,
        closingDate: companyBankAccount.closingDate ? new Date(companyBankAccount.closingDate) : null,
        faxAddress: companyBankAccount.faxAddress || "",
        posType: companyBankAccount.posType || "",
        transactionFee: companyBankAccount.transactionFee || "",
        blockedDays: companyBankAccount.blockedDays || "",
        merchantNumber: companyBankAccount.merchantNumber || "",
      });
    }
  }, [selectedItem, reset]);

  const onSubmit = async (formValues: any) => {
    try {
      const selectedBank = bankOptions.find((bank) => bank.code === data.bankName);

      await updateCompaniesMutation({
        variables: {
          where: { uid: companyUid || "" },
          update: {
            BankAccount: [
              {
                create: [
                  {
                    node: {
                      accountName: formValues.accountName,
                      accountNumber: formValues.accountNumber,
                      iban: formValues.iban,
                      bankName: selectedBank?.fullName || formValues.bankName,
                      BankAccountType: {
                        connect: [
                          {
                            where: {
                              node: {
                                uid: formValues.accountType,
                              },
                            },
                          },
                        ],
                      },
                      branchCity: formValues.branchProvince,
                      branchName: formValues.branchName,
                      branchCode: formValues.branchCode,
                      openingDate: formValues.openingDate ? new Date(formValues.openingDate).toISOString() : null,
                      closingDate: formValues.closingDate ? new Date(formValues.closingDate).toISOString() : null,
                      faxAddress: formValues.faxAddress || null,
                      posType: formValues.posType || null,
                      transactionFee: formValues.transactionFee || null,
                      blockedDays: formValues.blockedDays || null,
                      merchantNumber: formValues.merchantNumber || null,
                    },
                  },
                ],
              },
            ],
          },
        },
      });

      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("The company bank account was created successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to create the company bank account"),
        life: 3000,
      });
    } finally {
      setAddDia(false);
      setEditDia(false);
      refetch();
    }
  };
  const onEditSubmit = async (formValues: any) => {
    try {
      const selectedBank = bankOptions.find((bank) => bank.code === data.bankName);

      await updateCompaniesMutation({
        variables: {
          where: { uid: companyUid || "" },
          update: {
            BankAccount: [
              {
                where: { node: { uid: bankAccountUid || "" } },
                update: {
                  node: {
                    accountName: formValues.accountName,
                    accountNumber: formValues.accountNumber,
                    iban: formValues.iban,
                    bankName: selectedBank?.fullName || formValues.bankName,
                    BankAccountType: [
                      {
                        connect: [
                          {
                            where: {
                              node: {
                                uid: formValues.accountType || "",
                              },
                            },
                          },
                        ],
                      },
                    ],
                    branchCity: formValues.branchProvince,
                    branchName: formValues.branchName,
                    branchCode: formValues.branchCode,
                    openingDate: formValues.openingDate ? new Date(formValues.openingDate).toISOString() : null,
                    closingDate: formValues.closingDate ? new Date(formValues.closingDate).toISOString() : null,
                    faxAddress: formValues.faxAddress || null,
                    posType: formValues.posType || null,
                    transactionFee: formValues.transactionFee || null,
                    blockedDays: formValues.blockedDays || null,
                    merchantNumber: formValues.merchantNumber || null,
                  },
                },
              },
            ],
          },
        },
      });

      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("The company bank account was updated successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update the company bank account"),
        life: 3000,
      });
    } finally {
      setAddDia(false);
      setEditDia(false);
      refetch();
    }
  };

  return (
    <form id="CompanyForm">
      <SignumGeneralDialog
        title={editDia ? t("Edit Company Bank Account") : addDia ? t("Add Company Bank Account") : ""}
        show={true}
        handleFormClose={() => {
          setAddDia(false);
          setEditDia(false);
        }}
        handleSubmit={addDia ? handleSubmit(onSubmit) : editDia ? handleSubmit(onEditSubmit) : undefined}
        submitButtonLoading={updatedCompanyLoading}
      >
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
        {accountTypeModalVisible && (
          <AccountTypeForm
            visible={accountTypeModalVisible}
            onHide={() => setAccountTypeModalVisible(false)}
            onSubmit={handleAccountTypeSubmit}
            loading={createAccountTypeLoading}
            refetchAccountTypes={refetchAccountTypes}
          />
        )}
      </SignumGeneralDialog>
    </form>
  );
};
