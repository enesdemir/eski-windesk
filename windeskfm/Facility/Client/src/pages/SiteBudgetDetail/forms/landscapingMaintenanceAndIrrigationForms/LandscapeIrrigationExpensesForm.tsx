import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

type LandscapeIrrigationExpensesFormProps = {
  onChange?: (values: {
    totalLandscapeArea: number | null;
    scheduledDay: number | null;
    waterRequirementforLandscapeArea: number | null;
    unitPrice: number | null;
    calculationRate: number | null;
    category: string;
  }) => void;
};

const LandscapeIrrigationExpensesForm = ({ onChange }: LandscapeIrrigationExpensesFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = {
    totalLandscapeArea: number | null;
    scheduledDay: number | null;
    waterRequirementforLandscapeArea: number | null;
    unitPrice: number | null;
    calculationRate: number | null;
    category: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    totalLandscapeArea: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    scheduledDay: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    waterRequirementforLandscapeArea: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    unitPrice: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    calculationRate: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    category: yup.string().max(100, t("Maximum 100 characters")).nullable(),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      totalLandscapeArea: null,
      scheduledDay: null,
      waterRequirementforLandscapeArea: null,
      unitPrice: null,
      calculationRate: null,
      category: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      totalLandscapeArea: v.totalLandscapeArea,
      scheduledDay: v.scheduledDay,
      waterRequirementforLandscapeArea: v.waterRequirementforLandscapeArea,
      unitPrice: v.unitPrice,
      calculationRate: v.calculationRate,
      category: v.category ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Total Landscape Area")}
        </h6>
        <Controller
          name="totalLandscapeArea"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="TotalLandscapeArea"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Total Landscape Area") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("m²")}</span>
        <p style={{ color: "red" }}>{errors.totalLandscapeArea?.message}</p>
      </div>

      <div className="field col-6 md:col-6" id="scheduledDay">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Scheduled Irrigation Day")}
        </h6>
        <Controller
          name="scheduledDay"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="scheduledDay"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Scheduled Irrigation Day") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.scheduledDay?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Water Requirement for Landscape Area")}
        </h6>
        <Controller
          name="waterRequirementforLandscapeArea"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="WaterRequirementforLandscapeArea"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Water Requirement for Landscape Area") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("m³/Day")}</span>
        <p style={{ color: "red" }}>{errors.waterRequirementforLandscapeArea?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Unit Water Price")}
        </h6>
        <Controller
          name="unitPrice"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="unitPrice"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Unit Water Price") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/m³")}</span>
        <p style={{ color: "red" }}>{errors.unitPrice?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Calculation Rate")}
        </h6>
        <Controller
          name="calculationRate"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="CalculationRate"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Calculation Rate") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.calculationRate?.message}</p>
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

export default LandscapeIrrigationExpensesForm;
