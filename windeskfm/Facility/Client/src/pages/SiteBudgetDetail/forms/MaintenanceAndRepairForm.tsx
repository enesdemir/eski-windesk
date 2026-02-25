import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";

type MaintenanceAndRepairFormProps = {
  onChange?: (values: { amount: number | null; unitPrice: number | null }) => void;
};

const MaintenanceAndRepairForm = ({ onChange }: MaintenanceAndRepairFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = { amount: number | null; unitPrice: number | null };

  const schema: yup.ObjectSchema<any> = yup.object({
    amount: yup.number().typeError(t("This field is required")).required(t("This field is required")),
    unitPrice: yup.number().typeError(t("This field is required")).required(t("This field is required")),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      amount: null,
      unitPrice: null,
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({ amount: v.amount, unitPrice: v.unitPrice });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Amount")}
        </h6>
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="Amount"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              placeholder={t("Amount") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.amount?.message}</p>
      </div>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Unit Price")}
        </h6>
        <Controller
          name="unitPrice"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="UnitPrice"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Unit Price") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.unitPrice?.message}</p>
      </div>
      <div className="col-2 flex justify-content-end pt-3">
        <Button label={t("Apply")} icon="pi pi-check" type="submit" />
      </div>
    </form>
  );
};

export default MaintenanceAndRepairForm;
