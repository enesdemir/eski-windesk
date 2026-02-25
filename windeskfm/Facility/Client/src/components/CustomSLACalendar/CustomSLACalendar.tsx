import { Dropdown } from "primereact/dropdown";
import { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useSlaCalendarsQuery } from "../../graphql/queries/workorder/slaCalendar.queries.general.hooks";
import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  disabled?: boolean;
  required?: string;
}

const CustomSLACalendar = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  disabled,
  required,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useSlaCalendarsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        // realm: auth.auth.realm,
      },
    },
  });

  const newSLACalendars = (res: any) => {
    if (!res?.slaCalendars.length) return [];
    let slaCalendars = res?.slaCalendars?.[0]?.childOfSlaCalendarMain?.[0]?.parentOfSlaCalendar;
    slaCalendars = slaCalendars.map((item: any) => {
      return {
        name: item?.name,
        id: item?.id,
      };
    });
    return slaCalendars;
  };

  const memorizedSLACalendars = useMemo(() => newSLACalendars(data), [data]);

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
            options={memorizedSLACalendars}
            optionLabel="name"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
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

export default CustomSLACalendar;
