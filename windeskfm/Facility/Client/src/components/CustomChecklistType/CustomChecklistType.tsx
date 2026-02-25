import { Dropdown } from "primereact/dropdown";
import { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useCheckListTypeLazyQuery } from "../../graphql/queries/workorder/checklistType.queries.general.hooks";
import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  classificationLabel?: string;
  className?: string;
  setSelectedFaultCategory?: any;
  setSelectedRequestType?: any;
  disabled?: boolean;
  required?: string;
}

const CustomChecklistType = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  classificationLabel,
  className,
  setSelectedFaultCategory,
  setSelectedRequestType,
  disabled,
  required,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const [getChecklistTYpes, { data: checklistTypeData, refetch: checklistTYpeRefetch }] = useCheckListTypeLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
        language,
      },
    },
  });

  const handleGetChecklistTypes = () => {
    getChecklistTYpes()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const newChecklistTypes = (res: any) => {
    console.log("res", res);

    if (!res?.checkListTypes.length) return [];
    let checkListTypes = res?.checkListTypes;
    return checkListTypes;
  };

  const memorizedChecklistTypes = useMemo(() => newChecklistTypes(checklistTypeData), [checklistTypeData]);

  useEffect(() => {
    handleGetChecklistTypes();
  }, []);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={memorizedChecklistTypes}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            showClear
            disabled={disabled}
            className={required}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomChecklistType;
