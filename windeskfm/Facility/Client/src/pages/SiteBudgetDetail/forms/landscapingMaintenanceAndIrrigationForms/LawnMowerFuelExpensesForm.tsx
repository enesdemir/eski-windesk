import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

type LawnMowerFuelExpensesFormProps = {
  onChange?: (values: {
    estimatedFuelCost: number | null;
    scheduledDay: number | null;
    totalLandscapeArea: number | null;
    estimatedFuelConsumption: number | null;
    category: string;
  }) => void;
};

const LawnMowerFuelExpensesForm = ({ onChange }: LawnMowerFuelExpensesFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = {
    estimatedFuelCost: number | null;
    scheduledDay: number | null;
    totalLandscapeArea: number | null;
    estimatedFuelConsumption: number | null;
    category: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    estimatedFuelCost: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    scheduledDay: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    totalLandscapeArea: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    estimatedFuelConsumption: yup.number().typeError(t("This field is required")).required(t("This field is required")),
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
      estimatedFuelCost: null,
      scheduledDay: null,
      totalLandscapeArea: null,
      estimatedFuelConsumption: null,
      category: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      estimatedFuelCost: v.estimatedFuelCost,
      scheduledDay: v.scheduledDay,
      totalLandscapeArea: v.totalLandscapeArea,
      estimatedFuelConsumption: v.estimatedFuelConsumption,
      category: v.category ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Estimated Fuel Cost")}
        </h6>
        <Controller
          name="estimatedFuelCost"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="EstimatedFuelCost"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Estimated Fuel Cost") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/Litre")}</span>
        <p style={{ color: "red" }}>{errors.estimatedFuelCost?.message}</p>
      </div>

      <div className="field col-6 md:col-6" id="scheduledDay">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Scheduled Lawn-Mowing Day")}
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
              placeholder={t("Scheduled Lawn-Mowing Day") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.scheduledDay?.message}</p>
      </div>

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

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Estimated Fuel Consumption")}
        </h6>
        <Controller
          name="estimatedFuelConsumption"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="EstimatedFuelConsumption"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Estimated Fuel Consumption") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("Litre/Month")}</span>
        <p style={{ color: "red" }}>{errors.estimatedFuelConsumption?.message}</p>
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

export default LawnMowerFuelExpensesForm;
