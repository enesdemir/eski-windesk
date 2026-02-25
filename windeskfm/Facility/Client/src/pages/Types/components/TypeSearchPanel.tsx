import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

export type TypeFilterValues = {
  name: string;
  sapCode: string;
  modelNo: string;
  superSet: string;
};

interface Params {
  value: TypeFilterValues;
  onApply: (values: TypeFilterValues) => void;
  onClear: () => void;
  showSapCode: boolean;
}

const defaultValues: TypeFilterValues = {
  name: "",
  sapCode: "",
  modelNo: "",
  superSet: "",
};

export const TypeSearchPanel = React.memo(({ value, onApply, onClear, showSapCode }: Params) => {
  const { t } = useTranslation(["common"]);

  const { register, handleSubmit, setValue, reset } = useForm<TypeFilterValues>({
    defaultValues,
  });

  useEffect(() => {
    setValue("name", value.name ?? "");
    setValue("sapCode", value.sapCode ?? "");
    setValue("modelNo", value.modelNo ?? "");
    setValue("superSet", value.superSet ?? "");
  }, [setValue, value]);

  const handleClear = () => {
    reset(defaultValues);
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
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Name")}
            </h5>
            <InputText autoComplete="off" {...register("name")} style={{ width: "100%" }} />
          </div>

          {showSapCode ? (
            <div className="field col-12 md:col-3">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Sap Code")}
              </h5>
              <InputText autoComplete="off" {...register("sapCode")} style={{ width: "100%" }} />
            </div>
          ) : null}

          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Model No")}
            </h5>
            <InputText autoComplete="off" {...register("modelNo")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Super Set")}
            </h5>
            <InputText autoComplete="off" {...register("superSet")} style={{ width: "100%" }} />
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

TypeSearchPanel.displayName = "TypeSearchPanel";
