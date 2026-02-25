import { useAppSelector } from "@/app/hook";
import { RootState } from "@/app/store";
import { selectWorkspaces } from "@/features/WorkspaceListById/worksapceListByIdSlice";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Control, Controller, FieldErrors, FieldValues } from "react-hook-form";

export interface WorkspaceParams {
  name: string;
  id: number;
  labels: string[];
}

interface Params {
  // selectedWorkspace: WorkspaceParams;
  // setSelectedWorkspace: React.Dispatch<React.SetStateAction<WorkspaceParams>>;
  name: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
}
export const WorkspaceSelecter = ({ name, control, errors }: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);

  const workspaces = useSelector((state: RootState) => selectWorkspaces(state));

  return (
    // <div>
    //   <span className="mr-2">
    //     <Dropdown
    //       value={selectedWorkspace}
    //       options={workspaces}
    //       optionLabel="name"
    //       //   optionValue="id"
    //       onChange={(e: DropdownChangeEvent) => {
    //         setSelectedWorkspace(e?.value);
    //       }}
    //       placeholder={t("Select a Workspace")}
    //       style={{ width: "100%" }}
    //       showClear
    //       emptyMessage={t("No Data Found")}
    //       className="w-14rem ml-3"
    //     />
    //   </span>
    // </div>
    <>
      <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
        {t("Work Space")}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={workspaces}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              // setSelectedWorkspace && setSelectedWorkspace(e.value);
            }}
            filter
            style={{ width: "100%" }}
            showClear
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};
