import { Dropdown } from "primereact/dropdown";
import { useMemo } from "react";
import { Control, Controller, FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useTaskTypesQuery } from "../../graphql/queries/workorder/workflow.queries.general.hooks";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  className?: string;
  isDisabled?: boolean;
  selectedWorkspace?: any;
  required?: any;
}

const CustomTaskTypeTemplate = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  selectedWorkspace,
  required,
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useTaskTypesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      parentOfWorkSpacesWhere2: {
        id: selectedWorkspace?.id,
      },
      taskTypesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          language: language,
        },
      },
    },
  });

  const newTaskTypes = (data: any) => {
    if (!data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.taskTypesConnection?.edges?.length) return [];
    let taskTypes = data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.taskTypesConnection?.edges.map((item: any) => {
      return {
        code: item?.node?.code,
        name: item?.node?.name,
      };
    });
    return taskTypes;
  };

  const memorizedTaskTypes = useMemo(() => newTaskTypes(data), [data,selectedWorkspace]);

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
            className={required}
            value={field.value}
            options={memorizedTaskTypes}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};

export default CustomTaskTypeTemplate;
