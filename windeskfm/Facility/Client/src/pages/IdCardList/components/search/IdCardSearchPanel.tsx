import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";

import { IFilterIssue } from "../../interfaces";
import { useAppSelector } from "@/app/hook";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import CustomDefaultWorkspaceStates from "@/components/CustomDefaultWorkspaceStates/CustomDefaultWorkspaceStates";

interface Params {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  taskType: TaskType;
}

export const IdCardSearchPanel = React.memo(({ filter, setFilter, taskType }: Params) => {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      taskCode: "",
      createdAt: null,
      status: null,
      requestedBy: null,
      assignedUser: null,
      assignedGroup: null,
      createdBy: null,
    },
  });

  useEffect(() => {
    if (filter?.createdAt !== undefined && filter?.createdAt !== null) {
      const createdAt = filter.createdAt.map((date: string) => new Date(date));
      setValue("createdAt", createdAt);
    } else {
      setValue("createdAt", filter?.createdAt ?? null);
    }

    setValue("taskCode", filter?.taskCode ?? "");
    setValue("status", filter?.status ?? null);
    setValue("requestedBy", filter?.requestedBy ?? null);
    setValue("assignedUser", filter?.assignedUser ?? null);
    setValue("assignedGroup", filter?.assignedGroup ?? null);
    setValue("createdBy", filter?.createdBy ?? null);
  }, [filter, setValue]);

  const handleHide = () => {
    if (createdAtDates[1] === null) {
      setCreatedAtDates((prevDates) => {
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
        setValue("createdAt", updatedDates);
        return updatedDates;
      });
    }
  };

  const onSubmit = (data: any) => {
    setFilter((prev) => ({
      ...prev,
      taskCode: data.taskCode,
      createdAt: data.createdAt,
      status: data.status,
      requestedBy: data.requestedBy,
      assignedUser: data.assignedUser,
      assignedGroup: data.assignedGroup,
      createdBy: data.createdBy,
    }));
  };

  const handleSearchReset = () => {
    setCreatedAtDates([]);
    reset({
      taskCode: "",
      createdAt: null,
      status: null,
      requestedBy: null,
      assignedUser: null,
      assignedGroup: null,
      createdBy: null,
    });

    setFilter({
      taskCode: "",
      summary: "",
      requestedSpaces: null,
      requestedSpacesMultiple: null,
      selectedSpacesKeys: null,
      requestedBy: null,
      issueRequestType: null,
      issueRequestTypeKeys: null,
      additionalSupportRequestType: null,
      priority: null,
      workspace: null,
      assignedUser: null,
      taskType: null,
      createdAt: null,
      closedAt: null,
      status: null,
      assignedGroup: null,
      createdBy: null,
    });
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
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="formgrid grid">
          <div className="field col-12 md:col-4">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Task No")}
            </h5>
            <InputText autoComplete="off" {...register("taskCode")} style={{ width: "100%" }} />
            <p style={{ color: "red" }}>{errors.taskCode?.message as string}</p>
          </div>

          <div className="field col-12 md:col-4">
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

          <div className="field col-12 md:col-4">
            <CustomDefaultWorkspaceStates
              fieldLabel="Status"
              name="status"
              placeholder={t("")}
              control={control}
              errors={errors}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
              taskType={taskType}
              userId={sessionUser}
            />
          </div>

          <div className="field col-12 md:col-4">
            <CustomUserGraphql
              fieldLabel="Requested By"
              name="requestedBy"
              placeholder={t("")}
              control={control}
              errors={errors}
              selectedData={filter?.requestedBy}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
            />
          </div>

          <div className="field col-12 md:col-4">
            <CustomUserGraphql
              fieldLabel="Assigned User"
              name="assignedUser"
              placeholder={t("")}
              control={control}
              errors={errors}
              selectedData={filter?.assignedUser}
              isDisabled={false}
              className="text-sm font-medium line-height-1"
            />
          </div>

          <div className="field col-12 md:col-4">
            <CustomWorkSpaceGroupSingle
              fieldLabel="Assigned Group"
              name="assignedGroup"
              placeholder={t("")}
              control={control}
              errors={errors}
              workSpaceId={defaultWorkSpace?.id}
              className="text-sm font-medium line-height-1"
            />
          </div>

          <div className="field col-12 md:col-4">
            <CustomUserGraphql
              fieldLabel="Created By"
              name="createdBy"
              placeholder={t("")}
              control={control}
              errors={errors}
              selectedData={filter?.createdBy}
              isDisabled={false}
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
              onClick={handleSearchReset}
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

IdCardSearchPanel.displayName = "IdCardSearchPanel";
