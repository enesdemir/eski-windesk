import { Dropdown } from "primereact/dropdown";
import { useMemo } from "react";
import { Control, Controller, FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useWorkSpaceMainsQuery } from "../../graphql/queries/workorder/workflow.queries.general.hooks";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  className?: string;
  isDisabled?: boolean;
  workSpaceId?: any;
  required?: string;
  setSelectedWorkflow?: any;
  selectedWorkspace?: any;
}

const CustomWorkFlow = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  workSpaceId,
  required,
  setSelectedWorkflow,
  selectedWorkspace
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);
  
  const { data, loading, error } = useWorkSpaceMainsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      parentOfWorkSpacesWhere2: {
        id: workSpaceId,
      },
      parentOfWorkFlowsWhere2:{
        isDeleted: false,
      }
    },
  });

  const newWorkFlows = (res: any) => {
    if (!res?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows.length) return [];
    let workflows = res?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0]?.parentOfWorkFlows;
    return workflows;
  };

  const memorizedWorkFlows = useMemo(() => newWorkFlows(data), [data, workSpaceId]);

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
            options={memorizedWorkFlows}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              setSelectedWorkflow && setSelectedWorkflow(e.value);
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

export default CustomWorkFlow;
