import { FormInputText, FormRadioGroup, FormDropdown } from "@/components/FormComponents/FormField";
import React from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { useTransactionsQuery } from "@/graphql/queries/site/transaction.queries.general.hooks";
import { useCreateTransactionsMutation } from "@/graphql/mutations/site/addTransaction.mutation.general.hooks";
import { useUpdateTransactionsMutation } from "@/graphql/mutations/site/updateTransaction.mutation.general.hooks";
import { useGetBankAccountsQuery } from "@/graphql/queries/site/getBankAccounts.queries.general.hooks";

interface Params {
  siteListData: any;
}

interface TransactionSettingData {
  workOrderClosureDuration?: number;
  bankAccount?: string;
  transferDate?: string;
  logoId?: string;
  defaultSalaryAccount?: string;
  personnelPastTransactionLimit?: number;
  siteBankNumber?: string;
  cashRegister?: string;
  paymentManagement?: string;
  dailyBankDebtData?: string;
  expenseApprovalProcess?: string;
}

export const TransactionSettings = ({ siteListData }: Params) => {
  const { t } = useTranslation(["common"]);

  // Assume siteId is available from siteListData
  const siteId = siteListData?.sites[0]?.uid;

  const {
    data: bankAccountsData,
    loading: bankAccountsLoading,
    error: bankAccountsError,
  } = useGetBankAccountsQuery({
    variables: { where: { Site_SOME: { uid: siteId } } },
    skip: !siteId,
  });

  const bankAccountOptions = (bankAccountsData?.bankAccounts || []).map((acc) => ({
    name: `${acc.bankName || ""} - ${acc.accountName || ""} (${acc.accountNumber || ""})`,
    code: acc.uid,
  }));

  const {
    data: transactionData,
    loading: transactionLoading,
    refetch: refetchTransaction,
  } = useTransactionsQuery({
    variables: { where: { Site: { uid: siteId } } },
    skip: !siteId,
  });

  const [createTransaction] = useCreateTransactionsMutation();
  const [updateTransaction] = useUpdateTransactionsMutation();

  const requiredMsg = t("This field is required");
  const schema = yup.object({
    workOrderClosureDuration: yup.number().typeError(requiredMsg).required(requiredMsg),
    bankAccount: yup.string().required(requiredMsg),
    transferDate: yup.string().required(requiredMsg),
    // defaultSalaryAccount: yup.string().required(requiredMsg),
    personnelPastTransactionLimit: yup.number().typeError(requiredMsg).required(requiredMsg),
    siteBankNumber: yup.string().required(requiredMsg),
    cashRegister: yup.string().required(requiredMsg),
    paymentManagement: yup.string().required(requiredMsg),
    dailyBankDebtData: yup.string().required(requiredMsg),
    expenseApprovalProcess: yup.string().required(requiredMsg),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
  } = useForm<TransactionSettingData>({
    resolver: yupResolver(schema),
    defaultValues: {
      workOrderClosureDuration: undefined,
      bankAccount: undefined,
      transferDate: undefined,
      logoId: undefined,
      defaultSalaryAccount: undefined,
      personnelPastTransactionLimit: undefined,
      siteBankNumber: undefined,
      cashRegister: undefined,
      paymentManagement: undefined,
      dailyBankDebtData: undefined,
      expenseApprovalProcess: undefined,
    },
  });

  React.useEffect(() => {
    if (transactionData?.transactions?.[0]) {
      const tx = transactionData.transactions[0];
      reset({
        workOrderClosureDuration: tx.advanceClosingDuration ?? undefined,
        bankAccount: tx.paymentBankAccount?.uid ?? undefined,
        transferDate: tx.transferDate ?? undefined,
        logoId: tx.logoId ?? undefined,
        defaultSalaryAccount: tx.defaultSalaryBankAccount?.uid ?? undefined,
        personnelPastTransactionLimit: tx.sitePersonnelTransactionLimit ?? undefined,
        siteBankNumber: tx.siteBankNumber ?? undefined,
        cashRegister: tx.cashRegister ? "Kullanılıyor" : "Kullanılmıyor",
        paymentManagement: tx.paymentManagement ? "Kullanılıyor" : "Kullanılmıyor",
        dailyBankDebtData: tx.dailyBankDebtData ? "Gönderilsin" : "Gönderilmesin",
        expenseApprovalProcess: tx.expenseApprovalProcess ? "Kullanılıyor" : "Kullanılmıyor",
      });
    }
  }, [transactionData, reset]);

  const onSubmit = async (formData: TransactionSettingData) => {
    const tx = transactionData?.transactions?.[0];
    // Prepare previous ids
    const prevPaymentBankAccountId = tx?.paymentBankAccount?.uid;
    const prevDefaultSalaryBankAccountId = tx?.defaultSalaryBankAccount?.uid;

    // Prepare bank account connect/disconnect objects if present and changed
    const paymentBankAccount = formData.bankAccount
      ? formData.bankAccount !== prevPaymentBankAccountId
        ? {
            disconnect: prevPaymentBankAccountId ? { where: { node: { uid: prevPaymentBankAccountId } } } : undefined,
            connect: { where: { node: { uid: formData.bankAccount } } },
          }
        : { connect: { where: { node: { uid: formData.bankAccount } } } }
      : undefined;

    const defaultSalaryBankAccount = formData.defaultSalaryAccount
      ? formData.defaultSalaryAccount !== prevDefaultSalaryBankAccountId
        ? {
            disconnect: prevDefaultSalaryBankAccountId
              ? { where: { node: { uid: prevDefaultSalaryBankAccountId } } }
              : undefined,
            connect: { where: { node: { uid: formData.defaultSalaryAccount } } },
          }
        : { connect: { where: { node: { uid: formData.defaultSalaryAccount } } } }
      : undefined;

    const input = {
      advanceClosingDuration: formData.workOrderClosureDuration,
      transferDate: formData.transferDate,
      logoId: formData.logoId,
      sitePersonnelTransactionLimit: formData.personnelPastTransactionLimit,
      siteBankNumber: formData.siteBankNumber,
      cashRegister: formData.cashRegister === "Kullanılıyor",
      paymentManagement: formData.paymentManagement === "Kullanılıyor",
      dailyBankDebtData: formData.dailyBankDebtData === "Gönderilsin",
      expenseApprovalProcess: formData.expenseApprovalProcess === "Kullanılıyor",
      defaultSalaryBankAccount,
      paymentBankAccount,
      Site: { connect: { where: { node: { uid: siteId } } } },
    };
    if (!tx) {
      // Create expects input as array
      await createTransaction({ variables: { input: [input] } });
    } else {
      // Update expects where and update
      try {
        await updateTransaction({ variables: { where: { uid: tx.uid }, update: input } });
      } catch (e) {
        console.error("Apollo mutation error:", e);
      }
    }
    // Refetch and update form
    const { data: newData } = await refetchTransaction();
    if (newData?.transactions?.[0]) {
      const newTx = newData.transactions[0];
      reset({
        workOrderClosureDuration: newTx.advanceClosingDuration ?? undefined,
        bankAccount: newTx.paymentBankAccount?.uid ?? undefined,
        transferDate: newTx.transferDate ?? undefined,
        logoId: newTx.logoId ?? undefined,
        defaultSalaryAccount: newTx.defaultSalaryBankAccount?.uid ?? undefined,
        personnelPastTransactionLimit: newTx.sitePersonnelTransactionLimit ?? undefined,
        siteBankNumber: newTx.siteBankNumber ?? undefined,
        cashRegister: newTx.cashRegister ? "Kullanılıyor" : "Kullanılmıyor",
        paymentManagement: newTx.paymentManagement ? "Kullanılıyor" : "Kullanılmıyor",
        dailyBankDebtData: newTx.dailyBankDebtData ? "Gönderilsin" : "Gönderilmesin",
        expenseApprovalProcess: newTx.expenseApprovalProcess ? "Kullanılıyor" : "Kullanılmıyor",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="formgrid grid">
        <FormInputText
          label={t("workAdvanceClosingDuration")}
          name="workOrderClosureDuration"
          control={control}
          colSize="col-6"
          error={errors.workOrderClosureDuration}
          required
        />
        <FormDropdown
          label={t("bankAccountOutgoing")}
          name="bankAccount"
          control={control}
          options={bankAccountOptions}
          error={errors.bankAccount}
          colSize="col-6"
          required
          disabled={bankAccountsLoading}
        />
        <FormInputText
          label={t("transferDate")}
          name="transferDate"
          control={control}
          colSize="col-6"
          error={errors.transferDate}
          required={true}
        />
        <FormInputText label={t("logoId")} name="logoId" control={control} colSize="col-6" />
        <FormDropdown
          label={t("defaultSalaryPaymentAccount")}
          name="defaultSalaryAccount"
          control={control}
          options={bankAccountOptions}
          error={errors.defaultSalaryAccount}
          colSize="col-6"
          disabled={bankAccountsLoading}
        />
        <FormInputText
          label={t("personnelPastTransactionLimit")}
          name="personnelPastTransactionLimit"
          control={control}
          colSize="col-6"
          error={errors.personnelPastTransactionLimit}
        />
        <FormInputText
          label={t("siteBankNumber")}
          name="siteBankNumber"
          control={control}
          colSize="col-12"
          disabled
        />
        <FormRadioGroup
          label={t("cashRegister")}
          name="cashRegister"
          control={control}
          options={[
            { name: t("enabled"), code: "Kullanılıyor" },
            { name: t("disabled"), code: "Kullanılmıyor" },
          ]}
          colSize="col-3"
        />
        <FormRadioGroup
          label={t("paymentManagement")}
          name="paymentManagement"
          control={control}
          options={[
            { name: t("enabled"), code: "Kullanılıyor" },
            { name: t("disabled"), code: "Kullanılmıyor" },
          ]}
          colSize="col-3"
        />
        <FormRadioGroup
          label={t("dailyBankDebtData")}
          name="dailyBankDebtData"
          control={control}
          options={[
            { name: t("send"), code: "Gönderilsin" },
            { name: t("doNotSend"), code: "Gönderilmesin" },
          ]}
          colSize="col-3"
        />
        <FormRadioGroup
          label={t("expenseApprovalProcess")}
          name="expenseApprovalProcess"
          control={control}
          options={[
            { name: t("enabled"), code: "Kullanılıyor" },
            { name: t("disabled"), code: "Kullanılmıyor" },
          ]}
          colSize="col-3"
        />
      </div>
      <div className="field col-12 md:col-12" style={{ textAlign: "right" }}>
        <Button> {t("save")} </Button>
      </div>
    </form>
  );
};
