import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";

export type FacilityOperationFilterValues = {
  name: string;
  operationType: string;
  status: boolean | null;
  createdAtRange: [Date | null, Date | null] | null;
  updatedAtRange: [Date | null, Date | null] | null;
};

interface Props {
  value: FacilityOperationFilterValues;
  onApply: (values: FacilityOperationFilterValues) => void;
  onClear: () => void;
}

const defaultValues: FacilityOperationFilterValues = {
  name: "",
  operationType: "",
  status: null,
  createdAtRange: null,
  updatedAtRange: null,
};

export function FacilityOperationsSearchPanel({ value, onApply, onClear }: Props) {
  const { t } = useTranslation(["common"]);
  const { register, handleSubmit, setValue, control, reset } = useForm<FacilityOperationFilterValues>({
    defaultValues,
  });

  useEffect(() => {
    setValue("name", value.name ?? "");
    setValue("operationType", value.operationType ?? "");
    setValue("status", value.status ?? null);
    setValue("createdAtRange", value.createdAtRange ?? null);
    setValue("updatedAtRange", value.updatedAtRange ?? null);
  }, [setValue, value]);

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
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1 mb-2">{t("Operation Name")}</h5>
            <InputText autoComplete="off" {...register("name")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1 mb-2">{t("Operation Type")}</h5>
            <InputText autoComplete="off" {...register("operationType")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1 mb-2">{t("Status")}</h5>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  onChange={(e) => field.onChange(e.value)}
                  options={[
                    { label: t("Done"), value: true },
                    { label: t("Not Done"), value: false },
                  ]}
                  optionLabel="label"
                  optionValue="value"
                  placeholder={t("Select")}
                  showClear
                  style={{ width: "100%" }}
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1 mb-2">{t("Created At")}</h5>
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
                  hideOnRangeSelection
                  dateFormat="dd/mm/yy"
                  style={{ width: "100%" }}
                  placeholder={t("Select Date")}
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1 mb-2">{t("Updated At")}</h5>
            <Controller
              name="updatedAtRange"
              control={control}
              render={({ field }) => (
                <Calendar
                  value={field.value as any}
                  onChange={(e) => field.onChange((e.value as [Date | null, Date | null] | null) ?? null)}
                  selectionMode="range"
                  readOnlyInput
                  showIcon
                  hideOnRangeSelection
                  dateFormat="dd/mm/yy"
                  style={{ width: "100%" }}
                  placeholder={t("Select Date")}
                />
              )}
            />
          </div>
        </div>

        <div className="formgrid grid ml-1 mt-4">
          <div>
            <Button
              type="button"
              icon="pi pi-filter-slash"
              label={t("Clear")}
              className="p-button-outlined w-10rem"
              onClick={() => {
                reset(defaultValues);
                onClear();
              }}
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

