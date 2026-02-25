import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, set } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";
import TypesService from "../../services/types";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  setSelectedTypeData?: any;
  className?: string;
  superSet?: any; // Super set can be "Component" | "Spare" | "Resource" | "All";
  decision?: any;
  required?: string;
}

const CustomType = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  setSelectedTypeData,
  className,
  superSet,
  decision,
  required,
}: Params) => {
  const [typeData, setTypeData] = useState<Node[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const getType = async () => {
    await TypesService.findAll({
      page: 1,
      limit: 1000,
      orderBy: "ASC",
      superSet: superSet || "All",
      decision: decision,
    }).then((res) => {
      let temp = res.data.children.map((child: any) => ({
        name: child.name + "-" + child.brandModel + "-" + child.modelNo,
        key: child.key,
        id: child.id,
        modelNo: child.modelNo,
      }));
      setTypeData(temp);

      let hasType = temp.some((item: any) => item.id === data);

      // If the selected type is not on the displayed page, add the selected type to the list
      if (hasType === false && data !== undefined) {
        TypesService.nodeInfoById(data)
          .then((res2) => {
            let temp = {
              email: res2.data.properties.email,
              key: res2.data.properties.key,
              id: res2.data.id,
            };
            setTypeData((prev: any) => [...prev, temp]);
          })
          .catch((err) => {});
      }
    });
  };

  useEffect(() => {
    getType();
  }, []);

  const handleKeyDownType = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      TypesService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "name",
        searchColumn: "name",
        searchString: _searchKey,
        searchType: "CONTAINS",
        superSet: superSet || "All",
        decision: decision,
      })
        .then((response) => {
          response.data.children.map((element: any) => {
            TypesService.nodeInfoById(element.id).then((resNodeInfo) => {
              let temp: any = [];

              temp.push({
                name:
                  resNodeInfo.data.properties.name +
                  "-" +
                  resNodeInfo.data.properties.brandModel +
                  "-" +
                  resNodeInfo.data.properties.modelNo,
                key: resNodeInfo.data.properties.key,
                id: resNodeInfo.data.identity.low,
                modelNo: resNodeInfo.data.properties.modelNo,
              });
              setTypeData(temp);
            });
          });

          _searchKey = "";
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const handleChangeType = (e: any) => {
    if (e.target.value === "") {
      getType();
    }
  };

  const filterTemplate = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDownType}
          onChange={handleChangeType}
          placeholder={t("Search")}
        />
      </span>
    );
  };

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
            className={required}
            options={typeData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              TypesService.nodeInfoById(e.value as string).then((res) => {
                if (setSelectedTypeData) {
                  setSelectedTypeData({
                    warrantyGuarantorParts: res.data.properties.warrantyGuarantorParts,
                    warrantyGuarantorLabor: res.data.properties.warrantyGuarantorLabor,
                    warrantyDurationParts: res.data.properties.warrantyDurationParts,
                    warrantyDurationLabor: res.data.properties.warrantyDurationLabor,
                    warrantyDurationUnit: res.data.properties.warrantyDurationUnit,
                  });
                }
              });
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={placeholder}
            style={{ width: "100%" }}
            // panelStyle={{ width: "50%" }}
            emptyMessage={t("No Data Found")}
            // itemTemplate={(option) => (
            //   <div>
            //     <span>
            //       {option.name} {option.modelNo}
            //     </span>
            //   </div>
            // )}
            //TÜR İÇİN NAME VE MODEL NOYU BİRLİKTE GÖSTERİYORUZ OPTIONSTA
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomType;
