import { Dropdown } from "primereact/dropdown";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";

type OtherExpensesFormProps = {
  onChange?: (values: { costType: string | null; amountIncludingVAT: number | null }) => void;
};

const OtherExpensesForm = ({ onChange }: OtherExpensesFormProps) => {
  const { t } = useTranslation(["common"]);
  type FormValues = { costType: string | null; amountIncludingVAT: number | null };

  const schema: yup.ObjectSchema<any> = yup.object({
    costType: yup.string().typeError(t("This field is required")).required(t("This field is required")),
    amountIncludingVAT: yup.number().typeError(t("This field is required")).required(t("This field is required")),
  });
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      costType: null,
      amountIncludingVAT: null,
    },
  });

  const onSubmit = (v: FormValues) => {
    onChange?.({
      costType: v.costType ?? null,
      amountIncludingVAT: v.amountIncludingVAT,
    });
  };

  return (
    <form className="formgrid grid pt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="field col-6 md:col-6" id="CostType">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Cost Type")}
        </h6>
        <Controller
          name="costType"
          control={control}
          render={({ field }) => (
            <Dropdown
              id="CostType"
              value={field.value}
              options={[
                { label: t("Monthly Per Unit"), value: "monthly_per_unit" },
                { label: t("Monthly Per Building"), value: "monthly_per_building" },
                { label: t("Total Per Unit"), value: "total_per_unit" },
                { label: t("Total Per Building"), value: "total_per_building" },
                { label: t("Monthly"), value: "monthly" },
                { label: t("Total"), value: "total" },
              ]}
              onChange={(e) => field.onChange(e.value)}
              placeholder={t("Select Cost Type")}
              className="w-full"
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.costType?.message}</p>
      </div>
      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Amount Including VAT")}
        </h6>
        <Controller
          name="amountIncludingVAT"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="AmountIncludingVAT"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Amount Including VAT") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">TL</span>
        <p style={{ color: "red" }}>{errors.amountIncludingVAT?.message}</p>
      </div>
      <div className="col-2 flex justify-content-end pt-3">
        <Button label={t("Apply")} icon="pi pi-check" type="submit" />
      </div>
    </form>
  );
};

export default OtherExpensesForm;
