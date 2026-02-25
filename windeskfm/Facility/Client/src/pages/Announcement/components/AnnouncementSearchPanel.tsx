import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";

import { useAppSelector } from "@/app/hook";

export type AnnouncementFilterValues = {
  status: string | null;
  startDate: (string | Date | Date[] | null | undefined)[];
  endDate: (string | Date | Date[] | null | undefined)[];
};

interface Params {
  value: AnnouncementFilterValues;
  onApply: (values: AnnouncementFilterValues) => void;
  onClear: () => void;
}

export const AnnouncementSearchPanel = React.memo(({ value, onApply, onClear }: Params) => {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const [startDates, setStartDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
  const [endDates, setEndDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);

  const { handleSubmit, setValue, control, reset } = useForm<AnnouncementFilterValues>({
    defaultValues: {
      status: null,
      startDate: [],
      endDate: [],
    },
  });

  useEffect(() => {
    setValue("status", value.status ?? null);
    setValue("startDate", value.startDate ?? []);
    setValue("endDate", value.endDate ?? []);
  }, [value, setValue]);

  const handleClear = () => {
    setStartDates([]);
    setEndDates([]);
    reset({
      status: null,
      startDate: [],
      endDate: [],
    });
    onClear();
  };

  const handleHide = (dates: (string | Date | Date[] | null | undefined)[], setDates: any, fieldName: "startDate" | "endDate") => {
    if (dates[1] === null) {
      setDates((prevDates: any[]) => {
        const updatedDates = prevDates.map((date) => {
          if (date === null) {
            const newDate = new Date(prevDates[0] as Date);
            newDate.setHours(newDate.getHours() + 23);
            newDate.setMinutes(newDate.getMinutes() + 59);
            newDate.setSeconds(newDate.getSeconds() + 59);
            return newDate;
          }
          return date;
        });
        setValue(fieldName, updatedDates as any);
        return updatedDates;
      });
    }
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

  const statusOptions = [
    { label: t("Active"), value: "1" },
    { label: t("Passive"), value: "0" },
  ];

  return (
    <Panel headerTemplate={templatePanel} toggleable collapsed={true} className="announcement-search-panel">
      <form onSubmit={handleSubmit(onApply)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Status")}
            </h5>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  options={statusOptions}
                  optionLabel="label"
                  optionValue="value"
                  onChange={(e) => field.onChange(e.value)}
                  placeholder={t("Select")}
                  style={{ width: "100%" }}
                  showClear
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Start Date")}
            </h5>
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <Calendar
                  dateFormat="dd/mm/yy"
                  inputClassName="integrated-input"
                  value={field.value}
                  showIcon
                  style={{ width: "100%" }}
                  showButtonBar
                  locale={language}
                  hideOnDateTimeSelect={true}
                  onChange={(e) => {
                    field.onChange(e.value);
                    setStartDates(Array.isArray(e.value) ? e.value : [e.value]);
                  }}
                  selectionMode="range"
                  readOnlyInput
                  onHide={() => handleHide(startDates, setStartDates, "startDate")}
                />
              )}
            />
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("End Date")}
            </h5>
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <Calendar
                  dateFormat="dd/mm/yy"
                  inputClassName="integrated-input"
                  value={field.value}
                  showIcon
                  style={{ width: "100%" }}
                  showButtonBar
                  locale={language}
                  hideOnDateTimeSelect={true}
                  onChange={(e) => {
                    field.onChange(e.value);
                    setEndDates(Array.isArray(e.value) ? e.value : [e.value]);
                  }}
                  selectionMode="range"
                  readOnlyInput
                  onHide={() => handleHide(endDates, setEndDates, "endDate")}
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

AnnouncementSearchPanel.displayName = "AnnouncementSearchPanel";
