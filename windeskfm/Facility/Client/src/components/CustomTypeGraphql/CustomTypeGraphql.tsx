import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useMemo, useRef } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useGetTypesForCustomComponentLazyQuery } from "../../graphql/queries/asset/type.queries.hooks";
import { OrderBy, SuperSet } from "../../graphql/types/asset.types.d";
import useToast from "../../hooks/useToast";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: any;
  errors?: any;
  data?: any;
  setSelectedType?: any;
  className?: string;
  superSet?: any; // Super set can be "Component" | "Spare" | "Resource" | "All";
}

const CustomTypeGraphql = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  setSelectedType,
  className,
  superSet,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const searchKey = useRef<string>("");

  const [fetchTypes, { data: typeData, loading: typeLoading }] =
    useGetTypesForCustomComponentLazyQuery({
      fetchPolicy: "no-cache",
    });

    console.log(typeData, "type dataaa")
  const handleFetchTypes = () => {
    fetchTypes({
      variables: {
        options: {
          page: "1",
          limit: "100",
          orderBy: "ASC" as OrderBy,
          orderByColumn: "name",
        },
        where: {
          superSet: superSet as SuperSet,
          searchString: searchKey.current,
        },
      },
    })
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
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
    handleFetchTypes();
  }, [superSet, searchKey]);

  const newTypeData = (res: any) => {
    if (!res?.types.length) return [];
    return res?.types;
  };

  //ERR LOG NOT: useMemo kancasının amacı, belirli bir hesaplamanın gereksiz yere tekrarlanmasını önlemektir. 
  //Ancak, bu durumda searchKey değişkeni, useMemo'nun hesaplamayı yeniden yapmasını gerektirmiyor gibi görünmektedir.
  
  // const memorizedNewTypeData = useMemo(() => newTypeData(typeData), [typeData, searchKey]);
  const memorizedNewTypeData = useMemo(() => newTypeData(typeData), [typeData]);

  const handleKeyDown = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      searchKey.current = _searchKey;
      handleFetchTypes();
    }
  };

  const handleChange = async (e: any) => {
    if (e.target.value === "") {
      searchKey.current = "";
      handleFetchTypes();
    }
  };

  const filterTemplate = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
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
            options={memorizedNewTypeData}
            optionLabel="properties.name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              setSelectedType(e.value);
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={placeholder}
            style={{ width: "100%" }}
            onHide={() => {
              if (searchKey.current !== "") {
                searchKey.current = "";
                handleFetchTypes();
              }
            }}
            emptyMessage={typeLoading ? <ProgressSpinner /> : t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomTypeGraphql;
