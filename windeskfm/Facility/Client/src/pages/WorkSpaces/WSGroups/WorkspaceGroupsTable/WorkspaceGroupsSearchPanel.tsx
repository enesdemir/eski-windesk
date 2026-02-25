import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";

type FilterValues = {
  groupName: string;
  requestTypeCode: string | null;
};

interface Params {
  value: FilterValues;
  onApply: (values: FilterValues) => void;
  onClear: () => void;
}

export const WorkspaceGroupsSearchPanel = React.memo(({ value, onApply, onClear }: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
  } = useForm<FilterValues>({
    defaultValues: {
      groupName: "",
      requestTypeCode: null,
    },
  });

  useEffect(() => {
    setValue("groupName", value.groupName ?? "");
    setValue("requestTypeCode", value.requestTypeCode ?? null);
  }, [value, setValue]);

  const handleClear = () => {
    reset({
      groupName: "",
      requestTypeCode: null,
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
    <Panel headerTemplate={templatePanel} toggleable collapsed={true}>
      <form onSubmit={handleSubmit(onApply)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Group Name")}
            </h5>
            <InputText autoComplete="off" {...register("groupName")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-6">
            <CustomWorkOrderClassification
              fieldLabel="Request Type"
              name="requestTypeCode"
              placeholder={t("Select")}
              control={control}
              errors={{}}
              classificationLabel="IssueRequestType"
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

WorkspaceGroupsSearchPanel.displayName = "WorkspaceGroupsSearchPanel";
