import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";

export type SystemComponentFilterValues = {
  name: string;
  className: string;
  createdAtRange: [Date | null, Date | null] | null;
  areaName: string;
};

interface Params {
  value: SystemComponentFilterValues;
  onApply: (values: SystemComponentFilterValues) => void;
  onClear: () => void;
}

const defaultValues: SystemComponentFilterValues = {
  name: "",
  className: "",
  createdAtRange: null,
  areaName: "",
};

export function SystemComponentSearchPanel({ value, onApply, onClear }: Params) {
  const { t } = useTranslation(["common"]);
  const { register, handleSubmit, setValue, control, reset } = useForm<SystemComponentFilterValues>({
    defaultValues,
  });

  useEffect(() => {
    setValue("name", value.name ?? "");
    setValue("className", value.className ?? "");
    setValue("createdAtRange", value.createdAtRange ?? null);
    setValue("areaName", value.areaName ?? "");
  }, [setValue, value]);

  const handleClear = () => {
    reset(defaultValues);
    onClear();
  };

  const headerTemplate = (options: any) => {
    const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
    return (
      <div className={`${options.className} justify-content-start`}>
        <button className={options.togglerClassName} onClick={options.onTogglerClick}>
          <span className={toggleIcon}></span>
          <Ripple />
        </button>
        <span className={`${options.titleClassName} ml-2 text-color`} style={{ fontSize: "1rem" }}>
          {t("Search Filters")}
        </span>
      </div>
    );
  };

  return (
    <Panel headerTemplate={headerTemplate} toggleable collapsed={true}>
      <form onSubmit={handleSubmit(onApply)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Name")}
            </h5>
            <InputText autoComplete="off" {...register("name")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Class Name")}
            </h5>
            <InputText autoComplete="off" {...register("className")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Created At")}
            </h5>
            <Controller
              name="createdAtRange"
              control={control}
              render={({ field }) => (
                <Calendar
                  value={field.value as any}
                  onChange={(e) => field.onChange((e.value as [Date | null, Date | null] | null) ?? null)}
                  selectionMode="range"
                  readOnlyInput
                  showIcon
                  dateFormat="dd/mm/yy"
                  style={{ width: "100%" }}
                  placeholder={t("Select Date")}
                  hideOnRangeSelection
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Space Name")}
            </h5>
            <InputText autoComplete="off" {...register("areaName")} style={{ width: "100%" }} />
          </div>
        </div>

        <div className="formgrid grid ml-1 mt-4">
          <div>
            <Button
              type="button"
              icon="pi pi-filter-slash"
              label={t("Clear")}
              className="p-button-outlined w-10rem"
              onClick={handleClear}
            />
          </div>
          <div className="ml-4">
            <Button type="submit" icon="pi pi-search" label={t("Search2")} className="p-button w-10rem font-semibold" />
          </div>
        </div>
      </form>
    </Panel>
  );
}

