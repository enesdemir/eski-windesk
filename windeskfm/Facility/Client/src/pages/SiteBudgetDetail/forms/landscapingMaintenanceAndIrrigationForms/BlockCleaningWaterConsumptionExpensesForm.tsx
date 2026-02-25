import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

type BlockCleaningWaterConsumptionExpensesFormProps = {
  onChange?: (values: {
    numberofBlocks: number | null;
    estimatedWaterConsumptionLimit: number | null;
    unitPrice: number | null;
    category: string;
  }) => void;
};

const BlockCleaningWaterConsumptionExpensesForm = ({ onChange }: BlockCleaningWaterConsumptionExpensesFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = {
    numberofBlocks: number | null;
    estimatedWaterConsumptionLimit: number | null;
    unitPrice: number | null;
    category: string | null;
  };

  const schema: yup.ObjectSchema<any> = yup.object({
    numberofBlocks: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    estimatedWaterConsumptionLimit: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    unitPrice: yup.number().typeError(t("This field is required")).required(t("This field is required")),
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
      numberofBlocks: null,
      estimatedWaterConsumptionLimit: null,
      unitPrice: null,
      category: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      numberofBlocks: v.numberofBlocks,
      estimatedWaterConsumptionLimit: v.estimatedWaterConsumptionLimit,
      unitPrice: v.unitPrice,
      category: v.category ?? "",
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Number of Blocks")}
        </h6>
        <Controller
          name="numberofBlocks"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="NumberofBlocks"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={0}
              placeholder={t("Number of Blocks") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.numberofBlocks?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Estimated Water Consumption Limit")}
        </h6>
        <Controller
          name="estimatedWaterConsumptionLimit"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="EstimatedWaterConsumptionLimit"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Estimated Water Consumption Limit") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("m³/Month")}</span>
        <p style={{ color: "red" }}>{errors.estimatedWaterConsumptionLimit?.message}</p>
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

export default BlockCleaningWaterConsumptionExpensesForm;
