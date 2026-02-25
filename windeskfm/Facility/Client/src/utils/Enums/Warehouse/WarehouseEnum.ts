import * as yup from "yup";

export enum VirtualLabel {
  PhysicalWarehouse = "Physical_Warehouse",
  VehicleWarehouse = "Vehicle_Warehouse",
}

// Bu değerler component içinde useTranslation ile kullanılacak
export const warehouseTypeKeys = [
  { label: "Physical_Warehouse", translationKey: "Physical Warehouse" },
  { label: "Virtual_Warehouse", translationKey: "Virtual Warehouse" },
];

export const ActivePassiveArr: any = [
  { name: "Passive", key: true },
  { name: "Active", key: false },
];

// Schema factory function - component içinde t fonksiyonu ile çağrılacak
export const createWarehouseSchema = (t: (key: string) => string) =>
  yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    description: yup.string().max(256, t("This field accepts max 256 characters")),
    wareHouseCode: yup
      .string()
      .required(t("This field is required"))
      .max(50, t("This field accepts max 50 characters")),
    type: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    isActive: yup.string().required(t("This field is required")),
    startHour: yup
      .string()
      .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Sample Time Format : 20:30")
      .nullable(true)
      .transform((value, originalValue) => {
        if (originalValue === "") {
          return null;
        }
        return value;
      }),
    endHour: yup
      .string()
      .matches(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, "Sample Time Format : 20:30")
      .nullable(true)
      .transform((value, originalValue) => {
        if (originalValue === "") {
          return null;
        }
        return value;
      }),
    area: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    volume: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    location: yup.string().when({
      is: (virtualLabel: string) =>
        virtualLabel === VirtualLabel.PhysicalWarehouse || virtualLabel === VirtualLabel.VehicleWarehouse,
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
  });
