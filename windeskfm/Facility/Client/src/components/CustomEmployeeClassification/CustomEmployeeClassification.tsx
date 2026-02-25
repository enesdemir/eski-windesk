import { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Control, Controller, FieldErrors, FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "@/interfaces/node";
import EmployeeClassificationService from "@/services/employeeclassifications";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  classificationLabel: string;
  className?: string;
  setSelectedFaultCategory?: any;
  setSelectedRequestType?: any;
  disabled?: boolean;
  required?: string;
}

const CustomEmployeeClassification = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  classificationLabel,
  className,
  setSelectedFaultCategory,
  setSelectedRequestType,
  disabled,
  required,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [classifationData, setClassificationData] = useState<Node[]>([]);

  useEffect(() => {
    getClassification();
  }, []);

  const getClassification = async () => {
    await EmployeeClassificationService.findSelectedClassification({
      label: [classificationLabel],
    }).then((res) => {
      let temp = res?.data?.root?.children[0]?.children.map((child: Node) => ({
        key: child.key,
        code: child.code,
        name: child.name,
      }));
      setClassificationData(temp);
    });
  };

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={classifationData}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              field.onChange(e.value);
              if (setSelectedFaultCategory !== undefined) {
                setSelectedFaultCategory(e.value);
              }
              if (setSelectedRequestType !== undefined) {
                setSelectedRequestType(e.value);
              }
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            showClear
            disabled={disabled}
            className={required}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};

export default CustomEmployeeClassification;
