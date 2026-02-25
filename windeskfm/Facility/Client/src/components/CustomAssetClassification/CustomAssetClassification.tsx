import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import AssetClassificationsService from "../../services/assetclassifications";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  setCode: React.Dispatch<React.SetStateAction<string>>;
  control: any;
  errors: any;
  data: any;
  classificationLabel: string;
  isTypeExtended?: boolean;
  className?: string;
  isDisabled?: boolean;
  required?: string;
}

const CustomAssetClassification = ({
  fieldLabel,
  name,
  placeholder,
  setCode,
  control,
  errors,
  data,
  classificationLabel,
  isTypeExtended,
  className,
  isDisabled,
  required,
}: Params) => {
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const { t } = useTranslation(["common"]);

  const getClassification = async () => {
    await AssetClassificationsService.findAllActiveByLabel({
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
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={isTypeExtended ? data : field.value}
            className={required}
            options={classifationData.sort((a, b) => (a.name > b.name ? 1 : -1))} //option'ları harfe gre sıraladık
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              field.onChange(e.value);
              setCode(e.value);
              // AssetClassificationsService.nodeInfo(e.value as string, [classificationLabel])
              //   .then((res) => {
              //     setCode(res.data.properties.code || "");
              //   })
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomAssetClassification;
