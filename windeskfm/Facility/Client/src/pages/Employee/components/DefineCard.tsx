import React, { useState } from "react";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@hooks/useToast";
import { InputNumber } from "primereact/inputnumber";
import { useCreateCardMutation } from "@/graphql/mutations/employee/employee.mutation.hooks";
import { useEmployeeIdCardsLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  editableId: string | undefined | null;
  setDefineCardDia: React.Dispatch<React.SetStateAction<boolean>>;
  fetchEmployeeData? (): void;
}

const DefineCard = ({ editableId, setDefineCardDia, fetchEmployeeData }: Params) => {
  const [data, setData] = useState<any>();
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const reusableIdCardNumbersFlag = useFeatureFlag("reusable_id_card_numbers");

  const [getEmployeeIdCards, { data: employeeIdCardsData, loading: employeeIdCardsLoading }] =
    useEmployeeIdCardsLazyQuery();

  console.log("reusableIdCardNumbersFlag", reusableIdCardNumbersFlag);

  const schema = yup.object({
    cardNumber: yup.number().required(t("This field is required")).typeError(t("This field is required")),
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

  const [createCardMutation, { loading: createCardLoading, error: createCardError }] = useCreateCardMutation();

  const onSubmit = async (formData: any) => {
    const cardNumber = formData.cardNumber?.toString();
    if (!cardNumber) return;

    try {
      const { data: cardsWithThisNumberResponse } = await getEmployeeIdCards({
        variables: {
          where: { cardNumber },
          options: {
            limit: 20,
            offset: 0,
          },
        },
      });

      const cardsWithThisNumber = cardsWithThisNumberResponse?.employeeCards || [];
      const hasActiveCard = cardsWithThisNumber.some((card: any) => card.isActive);

      // 1) Block if there is already an active card with this number
      if (hasActiveCard) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("There is already an active card with this number"),
          life: 3000,
        });
        return;
      }

      // 2) If reuse is disabled, block if this number exists at all
      if (!reusableIdCardNumbersFlag && cardsWithThisNumber.length > 0) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("This card number is already in use"),
          life: 3000,
        });
        return;
      }

      // 3) Create the card
      const newEmployeeCard: any = {
        cardInput: {
          cardNumber,
          uid: editableId,
        },
      };

      const res = await createCardMutation({ variables: newEmployeeCard });

      if (res.data?.createCard) {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Card Defined"),
          life: 3000,
        });
        setDefineCardDia(false);
        fetchEmployeeData && fetchEmployeeData();
        reset();
      }
    } catch (e) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("An unexpected error occurred"),
        life: 3000,
      });
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Enter") {
      event.preventDefault(); // Enter tuşunun formu submit etmesini engeller
    }
  };

  return (
    <>
      <SignumGeneralDialog
        title={"Define Card"}
        show={true}
        handleFormClose={() => setDefineCardDia(false)}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createCardLoading}
      >
        <form id="DefineCardForm" onKeyDown={handleKeyDown}>
          <div className="formgrid grid">
            <div className="col-12 mt-4">
              <div className="grid">
                <div className="col-12">
                  <div className="field">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormNameTitle"
                    >
                      {t("Card Number")}
                    </h5>
                    <Controller
                      name="cardNumber"
                      control={control}
                      render={({ field }) => (
                        <InputNumber
                          style={{ width: "100%" }}
                          value={field.value}
                          useGrouping={false}
                          onChange={(e) => {
                            field.onChange(e.value);
                          }}
                        />
                      )}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                      {errors.cardNumber?.message}
                    </p>

                    <small style={{ display: "block", marginTop: "0.5em", color: "gray" }}>
                      {t("Scan your card or enter your card number")}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </SignumGeneralDialog>
    </>
  );
};

export default DefineCard;
