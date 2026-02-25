import { MultiSelect } from "primereact/multiselect";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
type CaretakerConsumptionFuelFormProps = {
  onChange?: (values: {
    numberOfCaretakerApartments: number | null;
    vacantCaretakerApartments: number | null;
    vacantCaretakerApartmentConsumptionPercentage: number | null;
    monthsForFuelUsage: string[];
    usageLimit: number | null;
    unitPrice: number | null;
    priceIncreaseRate: number | null;
    description: string;
  }) => void;
};

const CaretakerConsumptionFuelForm = ({ onChange }: CaretakerConsumptionFuelFormProps) => {
  const { t } = useTranslation(["common"]);

  type FormValues = {
    numberOfCaretakerApartments: number | null;
    vacantCaretakerApartments: number | null;
    vacantCaretakerApartmentConsumptionPercentage: number | null;
    monthsForFuelUsage: string[];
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
    vacantCaretakerApartments: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    vacantCaretakerApartmentConsumptionPercentage: yup
      .number()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    monthsForFuelUsage: yup
      .array()
      .of(yup.string().required())
      .min(1, t("At least one month must be selected") as string),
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
      vacantCaretakerApartments: null,
      vacantCaretakerApartmentConsumptionPercentage: null,
      monthsForFuelUsage: [],
      usageLimit: null,
      unitPrice: null,
      priceIncreaseRate: null,
      description: "",
    },
  });

  const months = [
    { label: t("January"), value: "January" },
    { label: t("February"), value: "February" },
    { label: t("March"), value: "March" },
    { label: t("April"), value: "April" },
    { label: t("May"), value: "May" },
    { label: t("June"), value: "June" },
    { label: t("July"), value: "July" },
    { label: t("August"), value: "August" },
    { label: t("September"), value: "September" },
    { label: t("October"), value: "October" },
    { label: t("November"), value: "November" },
    { label: t("December"), value: "December" },
  ];

  const onSubmit = (values: FormValues) => {
    onChange?.({
      numberOfCaretakerApartments: values.numberOfCaretakerApartments,
      vacantCaretakerApartments: values.vacantCaretakerApartments,
      vacantCaretakerApartmentConsumptionPercentage: values.vacantCaretakerApartmentConsumptionPercentage,
      monthsForFuelUsage: values.monthsForFuelUsage ?? [],
      usageLimit: values.usageLimit,
      unitPrice: values.unitPrice,
      priceIncreaseRate: values.priceIncreaseRate,
      description: values.description ?? "",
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
          {t("Vacant Caretaker Apartment")}
        </h6>
        <Controller
          name="vacantCaretakerApartments"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="VacantCaretakerApartment"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={0}
              placeholder={t("Vacant Caretaker Apartment") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.vacantCaretakerApartments?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Vacant Caretaker Apartment Consumption Percentage")}
        </h6>
        <Controller
          name="vacantCaretakerApartmentConsumptionPercentage"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="VacantCaretakerApartmentConsumptionPercentage"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="decimal"
              minFractionDigits={0}
              maxFractionDigits={2}
              suffix="%"
              placeholder={t("Vacant Caretaker Apartment Consumption Percentage") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.vacantCaretakerApartmentConsumptionPercentage?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Months for Fuel Usage")}
        </h6>
        <Controller
          name="monthsForFuelUsage"
          control={control}
          render={({ field }) => (
            <MultiSelect
              value={field.value}
              options={months}
              onChange={(e) => field.onChange(e.value)}
              placeholder={t("Select Month or Months") as string}
              display="chip"
              className="required"
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.monthsForFuelUsage?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Monthly Fuel Usage Limit")}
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
              placeholder={t("Monthly Fuel Usage Limit") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">m³</span>
        <p style={{ color: "red" }}>{errors.usageLimit?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Fuel Unit Price")}
        </h6>
        <Controller
          name="unitPrice"
          control={control}
          render={({ field }) => (
            <InputNumber
              id="FuelUnitPrice"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              className="required"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              placeholder={t("Fuel Unit Price") as string}
            />
          )}
        />
        <span className="ml-2 text-gray-500 text-sm whitespace-nowrap pointer-events-none">{t("TL/m³")}</span>
        <p style={{ color: "red" }}>{errors.unitPrice?.message}</p>
      </div>

      <div className="field col-6 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Fuel Price Increase Rate")}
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
              placeholder={t("Fuel Price Increase Rate") as string}
            />
          )}
        />
        <p style={{ color: "red" }}>{errors.priceIncreaseRate?.message}</p>
      </div>

      <div className="field col-12 md:col-6">
        <h6 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Description")}
        </h6>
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

export default CaretakerConsumptionFuelForm;
