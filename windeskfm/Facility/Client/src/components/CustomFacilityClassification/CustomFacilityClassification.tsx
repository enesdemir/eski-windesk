import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "../../interfaces/node";
import ClassificationsService from "../../services/classifications";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  setCode: React.Dispatch<React.SetStateAction<string>>;
  control: any;
  errors: any;
  data: any;
  classificationLabel: string;
  required?: string;
}

const CustomFacilityClassification = ({
  fieldLabel,
  name,
  placeholder,
  setCode,
  control,
  errors,
  data,
  classificationLabel,
  required,
}: Params) => {
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const { t } = useTranslation(["common"]);

  const getClassification = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: classificationLabel,
    }).then((res) => {
      let temp = res.data.root.children[0].children.map((child: Node) => ({
        key: child.key,
        code: child.code,
        name: child.name,
      }));
      setClassificationData(temp);
    });
  };

  useEffect(() => {
    getClassification();
  }, [classificationLabel]);

  return (
    <>
      <h5 className="required" style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            className={required}
            options={classifationData}
            optionLabel="name"
            optionValue="key"
            onChange={(e) => {
              ClassificationsService.nodeInfo(e.value as string, [classificationLabel]).then((res) => {
                field.onChange(e.value);
                setCode(res.data.properties.code || "");
              });
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomFacilityClassification;
