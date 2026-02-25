import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";
import { WorkspaceDropdown } from "../../../../SitesManagement/components/WorkspaceDropdown";
import FormField from "../FormField";
import { SiteDropdown } from "@/pages/Budget/components/SiteDropdown";

interface PositionSectionProps {
  control: Control<any>;
  errors: FieldErrors<any>;
  PositionTypeOptions: any[];
}

export default function PositionSection({ control, errors, PositionTypeOptions }: PositionSectionProps) {
  const { t } = useTranslation(["common"]);

  return (
    <div className="formgrid grid">
      <FormField
        name="targetPositionType"
        label={t("Applied Position")}
        required
        error={(errors as any)?.targetPositionType?.message}
      >
        <Controller
          name={"targetPositionType" as any}
          control={control}
          render={({ field }) => (
            <Dropdown
              {...field}
              options={PositionTypeOptions}
              className="w-full"
              placeholder={t("Select position type")}
            />
          )}
        />
      </FormField>

      <FormField
        name="targetWorkLocation"
        label={t("Preferred Work Location")}
        required
        error={(errors as any)?.targetWorkLocation?.message}
      >
        <Controller
          name={"targetWorkLocation" as any}
          control={control}
          render={({ field }) => (
            <div className={(errors as any)?.targetWorkLocation ? "w-full p-invalid" : "w-full"}>
              <SiteDropdown onChange={(val: any) => field.onChange(val)} />
              {typeof field.value === "object" && field.value && (field.value as any).name ? (
                <small className="text-color-secondary">
                  {t("Selected")}: {(field.value as any).name}
                </small>
              ) : null}
            </div>
          )}
        />
      </FormField>
    </div>
  );
}
