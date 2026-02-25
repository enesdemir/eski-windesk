import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { useAppSelector } from "@/app/hook";
import CustomDefaultWorkspaceStates from "@/components/CustomDefaultWorkspaceStates/CustomDefaultWorkspaceStates";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import { ComplaintTabLabel, TaskType } from "@/Enums/Workorder/workorder.enum";
import moment from "moment";
import { IFilterIssue } from "../../interfaces";
import "./HelpDeskIssueSearch.css";

interface Params {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  tabLabel?: string;
}

export const ComplaintSearchPanel = React.memo(({ filter, setFilter, tabLabel }: Params) => {
  const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const { t } = useTranslation(["common"]);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    setValue("taskCode", filter.taskCode);
    setValue(
      "createdAt",
      filter.createdAt && Array.isArray(filter.createdAt) && filter.createdAt.length >= 2
        ? filter.createdAt.map((s) => new Date(s))
        : filter.createdAt
    );
    setValue("status", filter.status);
    setValue("assignedUser", filter.assignedUser);
    setValue("assignedGroup", filter.assignedGroup);
    setValue("requestedBy", filter.requestedBy);
    setValue("createdBy", filter.createdBy);
  }, [filter, setValue]);

  const handleSearchReset = () => {
    setCreatedAtDates([]);
    setFilter({
      ...filter,
      taskCode: "",
      createdAt: null,
      status: null,
      assignedUser: null,
      assignedGroup: null,
      requestedBy: null,
      createdBy: null,
    });
  };

  const handleHide = () => {
    if (createdAtDates[1] === null && createdAtDates[0] != null) {
      setCreatedAtDates((prevDates) => {
        const updatedDates = prevDates.map((date, i) => {
          if (i === 1) {
            const newDate = new Date(prevDates[0] as Date);
            newDate.setHours(23, 59, 59, 999);
            return newDate;
          }
          return date;
        });
        setValue("createdAt", updatedDates);
        return updatedDates;
      });
    }
  };

  const toRefId = (v: any): string | null =>
    v == null || v === "" ? null : typeof v === "string" ? v.trim() || null : v?.referenceId ?? null;

  const normalizeCreatedAt = (value: unknown): string[] | null => {
    if (value == null) return null;
    const arr = Array.isArray(value) ? value : [value];
    if (arr.length === 0) return null;
    const asStrings = arr.every((x) => typeof x === "string");
    if (asStrings && arr.length >= 2 && arr[0] != null && arr[1] != null) return arr as string[];
    const dates = arr.filter((d): d is Date => d instanceof Date);
    if (dates.length === 0) return null;
    const start = moment(dates[0]).startOf("day").format("YYYY-MM-DDTHH:mm:ss");
    const end =
      dates.length >= 2
        ? moment(dates[1]).endOf("day").format("YYYY-MM-DDTHH:mm:ss")
        : moment(dates[0]).endOf("day").format("YYYY-MM-DDTHH:mm:ss");
    return [start, end];
  };

  const onSubmit = (data: any) => {
    const createdAt = normalizeCreatedAt(data.createdAt ?? filter.createdAt) ?? filter.createdAt;
    setFilter({
      ...filter,
      taskCode: data.taskCode ?? filter.taskCode,
      createdAt,
      status: data.status ?? filter.status,
      assignedUser: toRefId(data.assignedUser ?? filter.assignedUser),
      assignedGroup: data.assignedGroup ?? filter.assignedGroup,
      requestedBy: toRefId(data.requestedBy ?? filter.requestedBy),
      createdBy: toRefId(data.createdBy ?? filter.createdBy),
    });
  };

  const templatePanel = (options: any) => {
    const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
    const className = `${options.className} justify-content-between align-items-center w-full`;
    const titleClassName = `${options.titleClassName} ml-2 text-color`;
    const style = { fontSize: "1rem" };

    return (
      <div className={className} style={{ display: "flex" }}>
        <div className="flex align-items-center">
          <button className={options.togglerClassName} onClick={options.onTogglerClick} type="button">
            <span className={toggleIcon} />
            <Ripple />
          </button>
          <span className={titleClassName} style={style}>
            {t("Search Filters")}
          </span>
        </div>
      </div>
    );
  };

  return (
    <Panel headerTemplate={templatePanel} toggleable collapsed={true} className="helpdesk-search-panel">
      <div className="formgrid grid">
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            No
          </h5>
          <InputText autoComplete="off" {...register("taskCode")} style={{ width: "100%" }} />
          {errors?.taskCode?.message && <p style={{ color: "red" }}>{String(errors.taskCode.message)}</p>}
        </div>

        {tabLabel !== ComplaintTabLabel.OurComplaints && (
          <div className="field col-12 md:col-2">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Created At")}
            </h5>
            <Controller
              name="createdAt"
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
                    setCreatedAtDates(Array.isArray(e.value) ? e.value : [e.value]);
                  }}
                  selectionMode="range"
                  readOnlyInput
                  onHide={handleHide}
                />
              )}
            />
          </div>
        )}

        {tabLabel === ComplaintTabLabel.CompletedComplaints && (
          <div className="field col-12 md:col-2">
            <CustomDefaultWorkspaceStates
              fieldLabel={t("Status")}
              name="status"
              placeholder={t("Select Status")}
              control={control}
              errors={errors}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
              taskType={TaskType.Complaint}
              userId={sessionUser}
            />
          </div>
        )}

        <div className="field col-12 md:col-2">
          <CustomUserGraphql
            fieldLabel={t("Assigned User")}
            name="assignedUser"
            placeholder={t("Select")}
            control={control}
            errors={errors}
            selectedData={filter?.assignedUser ?? undefined}
            isDisabled={false}
            className="text-sm font-medium line-height-1"
          />
        </div>

        <div className="field col-12 md:col-2">
          <CustomWorkSpaceGroupSingle
            fieldLabel={t("Assigned Group")}
            name="assignedGroup"
            placeholder={t("Select")}
            control={control}
            errors={errors}
            workSpaceId={defaultWorkSpace?.id}
            className="text-sm font-medium line-height-1"
          />
        </div>

        <div className="field col-12 md:col-2">
          <CustomUserGraphql
            fieldLabel={t("Requested By")}
            name="requestedBy"
            placeholder={t("Select")}
            control={control}
            errors={errors}
            selectedData={filter?.requestedBy ?? undefined}
            isDisabled={false}
            className="text-sm font-medium line-height-1"
          />
        </div>

        <div className="field col-12 md:col-2">
          <CustomUserGraphql
            fieldLabel={t("Created By")}
            name="createdBy"
            placeholder={t("Select")}
            control={control}
            errors={errors}
            selectedData={filter?.createdBy ?? undefined}
            isDisabled={false}
            className="text-sm font-medium line-height-1"
          />
        </div>
      </div>

      <div className="formgrid grid ml-1 mt-5">
        <div>
          <Button
            type="button"
            icon="pi pi-filter-slash"
            label={t("Clear")}
            className="p-button-outlined w-10rem"
            onClick={handleSearchReset}
          />
        </div>
        <div className="ml-4">
          <Button
            type="button"
            icon="pi pi-search"
            label={t("Search2")}
            className="p-button w-10rem font-semibold"
            onClick={handleSubmit(onSubmit)}
          />
        </div>
      </div>
    </Panel>
  );
});

ComplaintSearchPanel.displayName = "ComplaintSearchPanel";
