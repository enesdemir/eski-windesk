import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";

export type ComponentFilterValues = {
  componentTypeId: number | null;
  componentCode: string;
  componentName: string;
  sapCode: string;
  areaName: string;
};

interface Params {
  value: ComponentFilterValues;
  onApply: (values: ComponentFilterValues) => void;
  onClear: () => void;
  showSapCode: boolean;
  typeOptions: Array<{ label: string; value: number }>;
}

export const ComponentSearchPanel = React.memo(({ value, onApply, onClear, showSapCode, typeOptions }: Params) => {
  const { t } = useTranslation(["common"]);

  const { register, handleSubmit, setValue, control, reset } = useForm<ComponentFilterValues>({
    defaultValues: {
      componentTypeId: null,
      componentCode: "",
      componentName: "",
      sapCode: "",
      areaName: "",
    },
  });

  useEffect(() => {
    setValue("componentTypeId", value.componentTypeId ?? null);
    setValue("componentCode", value.componentCode ?? "");
    setValue("componentName", value.componentName ?? "");
    setValue("sapCode", value.sapCode ?? "");
    setValue("areaName", value.areaName ?? "");
  }, [value, setValue]);

  const handleClear = () => {
    reset({
      componentTypeId: null,
      componentCode: "",
      componentName: "",
      sapCode: "",
      areaName: "",
    });
    onClear();
  };

  const templatePanel = (options: any) => {
    const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
    const className = `${options.className} justify-content-start`;
    const titleClassName = `${options.titleClassName} ml-2 text-color`;

    return (
      <div className={className}>
        <button className={options.togglerClassName} onClick={options.onTogglerClick}>
          <span className={toggleIcon}></span>
          <Ripple />
        </button>
        <span className={titleClassName} style={{ fontSize: "1rem" }}>
          {t("Search Filters")}
        </span>
      </div>
    );
  };

  return (
    <Panel headerTemplate={templatePanel} toggleable collapsed={true}>
      <form onSubmit={handleSubmit(onApply)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Component Type")}
            </h5>
            <Controller
              name="componentTypeId"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  options={typeOptions}
                  optionLabel="label"
                  optionValue="value"
                  onChange={(e) => field.onChange(e.value)}
                  placeholder={t("Select")}
                  style={{ width: "100%" }}
                  showClear
                  filter
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Component Code")}
            </h5>
            <InputText autoComplete="off" {...register("componentCode")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Component Name")}
            </h5>
            <InputText autoComplete="off" {...register("componentName")} style={{ width: "100%" }} />
          </div>

          {showSapCode && (
            <div className="field col-12 md:col-4">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Sap Code")}
              </h5>
              <InputText autoComplete="off" {...register("sapCode")} style={{ width: "100%" }} />
            </div>
          )}

          <div className="field col-12 md:col-4">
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
});

ComponentSearchPanel.displayName = "ComponentSearchPanel";
