import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import ResourceService from "../../services/resources";
import { Node } from "../../interfaces/node";
import { useAppSelector } from "../../app/hook";
import useToast from "../../hooks/useToast";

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

const CustomResource = ({ fieldLabel, name, placeholder, control, errors, data, setSelectedTypeData, className }: Params) => {

  const [resourceData, setResourceData] = useState<Node[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const getResource = async () => {

    await ResourceService.findResources({ page: 1, limit: 1000, orderBy: "ASC" })
      .then((res) => {

        let temp = res.data.children.map((child: any) => ({
          name: child.name,
          key: child.key,
          id: child.id
        })
        );
        setResourceData(temp);

        let hasType = temp.some((item: any) => item.id == data);

        // If the selected type is not on the displayed page, add the selected type to the list
        if (hasType === false && data !== undefined) {
          // ComponentService.nodeInfo(data).then(res2 => {

          //   let temp = {
          //     email: res2.data.properties.email,
          //     key: res2.data.properties.key,
          //     id: res2.data.id
          //   }
          //   setComponentData((prev: any) => [...prev, temp])
          // })
          //   .catch((err) => {
          //   })
        }
      });
  };

  useEffect(() => {
    getResource();
  }, []);


  const handleKeyDown = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault()
      let _searchKey = await e.target.value;
      ResourceService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "name",
        searchColumn: "name",
        searchString: _searchKey,
        searchType: "CONTAINS"
      })
        .then((response) => {
          setResourceData(response.data.children.map((child: any) => ({
            name: child.name,
            key: child.key,
            id: child.id
          })
          ));

          _searchKey = "";
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
  }

  const handleChange = (e: any) => {
    if (e.target.value === "") {
      getResource();
    }
  }

  const filterTemplate = (event: any, options: any) => {

    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText style={{ width: "100%" }} onKeyDown={handleKeyDown} onChange={handleChange} placeholder={t("Search")} />
      </span>
    )
  }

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
            options={resourceData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            filterTemplate={filterTemplate}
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

export default CustomResource;
