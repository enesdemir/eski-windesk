import { Dropdown } from "primereact/dropdown";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useWareHousesLazyQuery } from "../../graphql/queries/facility/warehouse.queries.hooks";
import useToast from "../../hooks/useToast";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: any;
  errors?: any;
  data?: any;
  className?: string;
  required?: string;
}

const CustomWarehouse = ({ fieldLabel, name, placeholder, control, errors, data, className, required }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const searchKey = useRef<string>("");

  const [getWarehousesLazy, { data: warehouseData }] = useWareHousesLazyQuery({
    fetchPolicy: "no-cache",
  });

  const handleFetchWarehouses = () => {
    getWarehousesLazy()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
        return res;
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    handleFetchWarehouses();
  }, []);

  // const newTypeData = (res: any) => {
  //   if (!res?.types.length) return [];
  //   return res?.types;
  // };

  // const memorizedNewTypeData = useMemo(() => newTypeData(typeData), [typeData, searchKey]);

  // const handleKeyDown = async (e: any) => {
  //   if (e.key === "Enter") {
  //     e.preventDefault();
  //     let _searchKey = await e.target.value;
  //     searchKey.current = _searchKey;
  //     handleFetchTypes();
  //   }
  // };

  // const handleChange = async (e: any) => {
  //   if (e.target.value === "") {
  //     searchKey.current = "";
  //     handleFetchTypes();
  //   }
  // };

  // const filterTemplate = (event: any, options: any) => {
  //   return (
  //     <span className="p-input-icon-left" style={{ width: "100%" }}>
  //       <i className="pi pi-search" />
  //       <InputText
  //         style={{ width: "100%" }}
  //         onKeyDown={handleKeyDown}
  //         onChange={handleChange}
  //         placeholder={t("Search")}
  //       />
  //     </span>
  //   );
  // };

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
            options={warehouseData?.wareHouses || []}
            optionLabel="properties.name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            // filterTemplate={filterTemplate}
            placeholder={placeholder}
            style={{ width: "100%" }}
            // onHide={() => {
            //   if (searchKey.current !== "") {
            //     searchKey.current = "";
            //     handleFetchTypes();
            //   }
            // }}
            // emptyMessage={typeLoading ? <ProgressSpinner /> : t("No Data Found")}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomWarehouse;
