import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

type CaretakerConsumptionElectricFormProps = {
  onChange?: (values: {
    numberOfCaretakerApartments: number | null;
    usageLimit: number | null;
    unitPrice: number | null;
    priceIncreaseRate: number | null;
    description: string;
  }) => void;
};

const CaretakerConsumptionElectricForm = ({ onChange }: CaretakerConsumptionElectricFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = {
    numberOfCaretakerApartments: number | null;
    usageLimit: number | null;
    unitPrice: number | null;
    priceIncreaseRate: number | null;
    description: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    numberOfCaretakerApartments: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    usageLimit: yup.number().typeError(t("This field is required")).required(t("This field is required")),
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
      numberOfCaretakerApartments: null,
      usageLimit: null,
      unitPrice: null,
      priceIncreaseRate: null,
      description: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      numberOfCaretakerApartments: v.numberOfCaretakerApartments,
      usageLimit: v.usageLimit,
      unitPrice: v.unitPrice,
      priceIncreaseRate: v.priceIncreaseRate,
      description: v.description ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Number of Caretaker Apartments")}
        </h6>
        <Controller
          name="numberOfCaretakerApartments"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="NumberofCaretakerApartments"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={0}
              placeholder={t("Number of Caretaker Apartments") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.numberOfCaretakerApartments?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Monthly Electric Usage Limit")}
        </h6>
        <Controller
          name="usageLimit"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="usageLimit"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Monthly Electric Usage Limit") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">kWh</span>
        <p style={{ color: "red" }}>{errors.usageLimit?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Electric Unit Price")}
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
              placeholder={t("Electric Unit Price") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/kWh")}</span>
        <p style={{ color: "red" }}>{errors.unitPrice?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Electric Price Increase Rate")}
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
              placeholder={t("Electric Price Increase Rate") as string}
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

export default CaretakerConsumptionElectricForm;
