import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import SapService,{SuperSetEnum} from "../../services/sap";
import { Node } from "../../interfaces/node";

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

const CustomComponents = ({ fieldLabel, name, placeholder, control, errors, data, setSelectedTypeData, className }: Params) => {

  const [componentsData, setComponentsData] = useState<Node[]>([]);
  const { t } = useTranslation(["common"]);

  const getComponents = async () => {
    await SapService.getTypesBySuperSet(SuperSetEnum.COMPONENT)
      .then((res) => {
        let temp = res.data.children.map((child: any) => ({
          ...child,
          name: child.type_name,
        })
        );
        setComponentsData(temp);
      });
  };

  useEffect(() => {
    getComponents();
  }, []);


  return (
    <>

      <h5 className={className} style={{ marginBottom: "0.5em" }}>{t(fieldLabel)}</h5>
      <Controller
        defaultValue={+data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={componentsData}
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

export default CustomComponents;
