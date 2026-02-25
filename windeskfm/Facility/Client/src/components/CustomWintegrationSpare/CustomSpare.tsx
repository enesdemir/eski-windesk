import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "../../interfaces/node";
import SapService, { SuperSetEnum } from "../../services/sap";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  setSelectedTypeData?: any;
  className?: string;
}

const CustomSpare = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  setSelectedTypeData,
  className,
}: Params) => {
  const [spareData, setSpareData] = useState<Node[]>([]);
  const { t } = useTranslation(["common"]);

  const getSpare = async () => {
    await SapService.getTypesBySuperSet(SuperSetEnum.SPARE).then((res) => {
      let temp = res.data.children.map((child: any) => ({
        ...child,
        name: child.type_name,
      }));
      setSpareData(temp);
    });
  };

  useEffect(() => {
    getSpare();
  }, []);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={+data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={spareData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={placeholder}
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomSpare;
