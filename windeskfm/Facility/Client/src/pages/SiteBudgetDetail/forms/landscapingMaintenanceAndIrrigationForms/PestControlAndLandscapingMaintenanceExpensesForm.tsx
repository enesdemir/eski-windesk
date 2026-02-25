import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";

type PestControlAndLandscapingMaintenanceExpensesFormProps = {
  onChange?: (values: {
    numberofApartments: number | null;
    pestControlAndLandscapingMaintenance: number | null;
    category: string;
  }) => void;
};

const PestControlAndLandscapingMaintenanceExpensesForm = ({
  onChange,
}: PestControlAndLandscapingMaintenanceExpensesFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = {
    numberofApartments: number | null;
    pestControlAndLandscapingMaintenance: number | null;
    category: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    numberofApartments: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    pestControlAndLandscapingMaintenance: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    category: yup.string().max(100, t("Maximum 100 characters")).nullable(),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      numberofApartments: null,
      pestControlAndLandscapingMaintenance: null,
      category: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      numberofApartments: v.numberofApartments,
      pestControlAndLandscapingMaintenance: v.pestControlAndLandscapingMaintenance,
      category: v.category ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Number of Apartments")}
        </h6>
        <Controller
          name="numberofApartments"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="NumberofApartments"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              min={0}
              maxFractionDigits={0}
              placeholder={t("Number of Apartments") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.numberofApartments?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Pest Control and Landscaping Maintenance")}
        </h6>
        <Controller
          name="pestControlAndLandscapingMaintenance"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="PestControlAndLandscapingMaintenance"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Pest Control and Landscaping Maintenance") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/Month")}</span>
        <p style={{ color: "red" }}>{errors.pestControlAndLandscapingMaintenance?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 style={{ marginBottom: "0.5em" }}>{t("Category")}</h6>
        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <InputText
              id="Category"
              value={field.value ?? ""}
              onChange={field.onChange}
              placeholder={t("Category") as string}
              maxLength={100}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.category?.message}</p>
      </div>
      <div className="col-2 flex justify-content-end pt-3">
        <Button label={t("Apply")} icon="pi pi-check" type="submit" />
      </div>
    </form>
  );
};

export default PestControlAndLandscapingMaintenanceExpensesForm;
