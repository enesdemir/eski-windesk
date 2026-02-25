import { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Control, Controller, FieldErrors, FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "@/interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";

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
  setCode?: any;
  disabled?: boolean;
  required?: string;
  setClassificationValue?: any;
}

const CustomWorkOrderClassification = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  classificationLabel,
  className,
  setSelectedFaultCategory,
  setSelectedRequestType,
  setCode,
  disabled,
  required,
  setClassificationValue,
}: Params) => {
  const { t, i18n } = useTranslation(["common"]);

  const [classifationData, setClassificationData] = useState<Node[]>([]);

  useEffect(() => {
    getClassification(i18n.language);
  }, [classificationLabel, i18n.language]);

  const getClassification = async (language?: string) => {
    setClassificationData([]);
    await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel],
      language,
    }).then((res) => {
      let temp = res?.data?.root?.children[0]?.children?.map((child: Node) => ({
        key: child.key,
        code: child.code,
        name: child.name,
        id: child.id,
        labels: child.labels,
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
              if (setClassificationValue) {
                const _classificationValue = classifationData.find((item) => item.code === e.value);
                if (_classificationValue) {
                  _classificationValue.id = (_classificationValue as any).id?.low;
                  setClassificationValue(_classificationValue);
                }
              }
              if (setSelectedFaultCategory !== undefined) {
                setSelectedFaultCategory(e.value);
              }
              if (setSelectedRequestType !== undefined) {
                setSelectedRequestType(e.value);
              }
              if (setCode !== undefined) {
                setCode(e.value);
              }
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            showClear
            disabled={disabled}
            className={required}
            emptyMessage={t("No Data Found")}
            filter
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkOrderClassification;
