import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

import CustomEmployeeClassification from "@/components/CustomEmployeeClassification/CustomEmployeeClassification";

export type EmployeeFilterValues = {
  pid: string;
  tckn: string;
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string;
  statusCode: string | null;
};

interface Params {
  value: EmployeeFilterValues;
  onApply: (values: EmployeeFilterValues) => void;
  onClear: () => void;
}

export const EmployeeSearchPanel = React.memo(({ value, onApply, onClear }: Params) => {
  const { t } = useTranslation(["common"]);

  const { register, handleSubmit, setValue, control, reset } = useForm<EmployeeFilterValues>({
    defaultValues: {
      pid: "",
      tckn: "",
      firstName: "",
      lastName: "",
      company: "",
      jobTitle: "",
      statusCode: null,
    },
  });

  useEffect(() => {
    setValue("pid", value.pid ?? "");
    setValue("tckn", value.tckn ?? "");
    setValue("firstName", value.firstName ?? "");
    setValue("lastName", value.lastName ?? "");
    setValue("company", value.company ?? "");
    setValue("jobTitle", value.jobTitle ?? "");
    setValue("statusCode", value.statusCode ?? null);
  }, [value, setValue]);

  const handleClear = () => {
    reset({
      pid: "",
      tckn: "",
      firstName: "",
      lastName: "",
      company: "",
      jobTitle: "",
      statusCode: null,
    });
    onClear();
  };

  const templatePanel = (options: any) => {
    const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
    const className = `${options.className} justify-content-start`;
    const titleClassName = `${options.titleClassName} ml-2 text-color`;
    const style = { fontSize: "1rem" };

    return (
      <div className={className}>
        <button className={options.togglerClassName} onClick={options.onTogglerClick}>
          <span className={toggleIcon}></span>
          <Ripple />
        </button>
        <span className={titleClassName} style={style}>
          {t("Search Filters")}
        </span>
      </div>
    );
  };

  return (
    <Panel headerTemplate={templatePanel} toggleable collapsed={true} >
      <form onSubmit={handleSubmit(onApply)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Employee PID")}
            </h5>
            <InputText autoComplete="off" {...register("pid")} style={{ width: "100%" }} />
          </div>
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("TCKN")}
            </h5>
            <InputText autoComplete="off" {...register("tckn")} style={{ width: "100%" }} />
          </div>
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("First Name")}
            </h5>
            <InputText autoComplete="off" {...register("firstName")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Last Name")}
            </h5>
            <InputText autoComplete="off" {...register("lastName")} style={{ width: "100%" }} />
          </div>
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Company")}
            </h5>
            <InputText autoComplete="off" {...register("company")} style={{ width: "100%" }} />
          </div>
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Job Title")}
            </h5>
            <InputText autoComplete="off" {...register("jobTitle")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <CustomEmployeeClassification
              fieldLabel="Employee Status"
              name="statusCode"
              placeholder={t("Select Status")}
              control={control}
              errors={{}}
              classificationLabel="EmployeeStatu"
              className="text-sm font-medium line-height-1"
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

EmployeeSearchPanel.displayName = "EmployeeSearchPanel";
