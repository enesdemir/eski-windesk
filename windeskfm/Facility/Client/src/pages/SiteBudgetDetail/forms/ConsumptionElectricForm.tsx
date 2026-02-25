import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";

type ConsumptionElectricFormProps = {
  onChange?: (values: {
    commonAreaTotalPower: number | null;
    dailyPowerConsumption: number | null;
    unitPrice: number | null;
    priceIncreaseRate: number | null;
    description: string;
  }) => void;
};

const ConsumptionElectricForm = ({ onChange }: ConsumptionElectricFormProps) => {
  const { t } = useTranslation(["common"]);

  type FormValues = {
    commonAreaTotalPower: number | null;
    dailyPowerConsumption: number | null;
    unitPrice: number | null;
    priceIncreaseRate: number | null;
    description: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    commonAreaTotalPower: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    dailyPowerConsumption: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    unitPrice: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    priceIncreaseRate: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    description: yup.string().max(200, t("Maximum 200 characters")).nullable(),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      commonAreaTotalPower: null,
      dailyPowerConsumption: null,
      unitPrice: null,
      priceIncreaseRate: null,
      description: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    onChange?.({
      commonAreaTotalPower: values.commonAreaTotalPower,
      dailyPowerConsumption: values.dailyPowerConsumption,
      unitPrice: values.unitPrice,
      priceIncreaseRate: values.priceIncreaseRate,
      description: values.description ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Common Area Total Power")}
        </h6>
        <Controller
          name="commonAreaTotalPower"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="CommonAreaTotalPower"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Common Area Total Power") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("kW/Hour")}</span>
        <p style={{ color: "red" }}>{errors.commonAreaTotalPower?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Daily Power Consumption")}
        </h6>
        <Controller
          name="dailyPowerConsumption"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="DailyPowerConsumption"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Daily Power Consumption") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("Hours/Day")}</span>
        <p style={{ color: "red" }}>{errors.dailyPowerConsumption?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Electricity Unit Price")}
        </h6>
        <Controller
          name="unitPrice"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="ElectricityUnitPrice"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Electricity Unit Price") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/kW")}</span>
        <p style={{ color: "red" }}>{errors.unitPrice?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Electricity Price Increase Rate")}
        </h6>
        <Controller
          name="priceIncreaseRate"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="priceIncreaseRate"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              suffix="%"
              placeholder={t("Electricity Price Increase Rate") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.priceIncreaseRate?.message}</p>
      </div>

      <div className="field col-12 md:col-12">
        <h6 style={{ marginBottom: "0.5em" }}>{t("Description")}</h6>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <InputText
              id="Description"
              value={field.value ?? ""}
              onChange={field.onChange}
              placeholder={t("Description") as string}
              maxLength={200}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.description?.message}</p>
      </div>
      <div className="col-2 flex justify-content-end pt-3">
        <Button label={t("Apply")} icon="pi pi-check" type="submit" />
      </div>
    </form>
  );
};

export default ConsumptionElectricForm;
