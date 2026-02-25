import { Dropdown } from "primereact/dropdown";
import { useMemo } from "react";
import { Control, Controller, FieldErrors, FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useSlasByWorkflowQuery } from "../../graphql/queries/workorder/sla.queries.general.hooks";
import { SlasByWorkflowQuery } from "@/graphql/types/workorder.generalTypes";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  className?: string;
  isDisabled?: boolean;
  selectedWorkflow?: any;
  required?: string;
  taskType?: string;
  slaFilter?: string;
}

const CustomSLAByWorkflow = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  selectedWorkflow,
  required,
  taskType,
  slaFilter
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useSlasByWorkflowQuery({
    variables: {
      where: {
        taskType_SOME: {
          code: taskType,
        },
      },
      slasWhere2: {
        isDeleted: false,
      },
    },
  });

  const dataMapper = (data: SlasByWorkflowQuery | undefined) => {
    if (!data?.workSpaceWorkFlowsConnection?.edges?.[0]?.node?.slas) return [];
    const slas = data?.workSpaceWorkFlowsConnection?.edges?.flatMap((edge) => {
      return edge.node.slas
        .filter((sla) => slaFilter === undefined || String(sla.id) !== String(slaFilter))
        .map((sla) => ({
          id: sla.id,
          name: sla.name,
        }));
    });
    return slas;
  };

  const memoizedData = useMemo(() => dataMapper(data), [data]);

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
            options={memoizedData}
            optionLabel="name"
            optionValue="id"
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

export default CustomSLAByWorkflow;
