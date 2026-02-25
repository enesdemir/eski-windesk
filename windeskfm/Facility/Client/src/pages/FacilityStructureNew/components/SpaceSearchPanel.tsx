import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";

export interface SpaceSearchFilterValues {
  name: string;
  isMerged: boolean | null;
  isDivided: boolean | null;
}

interface Props {
  value: SpaceSearchFilterValues;
  onApply: (values: SpaceSearchFilterValues) => void;
  onClear: () => void;
}

export const defaultSpaceSearchFilterValues: SpaceSearchFilterValues = {
  name: "",
  isMerged: null,
  isDivided: null,
};

export const SpaceSearchPanel = React.memo(({ value, onApply, onClear }: Props) => {
  const { t } = useTranslation(["common"]);
  const { register, control, handleSubmit, setValue, reset } = useForm<SpaceSearchFilterValues>({
    defaultValues: defaultSpaceSearchFilterValues,
  });

  useEffect(() => {
    setValue("name", value.name ?? "");
    setValue("isMerged", value.isMerged ?? null);
    setValue("isDivided", value.isDivided ?? null);
  }, [setValue, value]);

  const yesNoOptions = [
    { label: t("Yes"), value: true },
    { label: t("No"), value: false },
  ];

  const handleClear = () => {
    reset(defaultSpaceSearchFilterValues);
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
              {t("Name")}
            </h5>
            <InputText autoComplete="off" {...register("name")} style={{ width: "100%" }} />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Is merged space?")}
            </h5>
            <Controller
              name="isMerged"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  options={yesNoOptions}
                  onChange={(e) => field.onChange(e.value)}
                  optionLabel="label"
                  optionValue="value"
                  placeholder={t("Select")}
                  style={{ width: "100%" }}
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Is divided space?")}
            </h5>
            <Controller
              name="isDivided"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  options={yesNoOptions}
                  onChange={(e) => field.onChange(e.value)}
                  optionLabel="label"
                  optionValue="value"
                  placeholder={t("Select")}
                  style={{ width: "100%" }}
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

SpaceSearchPanel.displayName = "SpaceSearchPanel";
