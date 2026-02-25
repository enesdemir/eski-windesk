import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import ContactService from "../../services/contact";
import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  setCreatedByNodeId?: React.Dispatch<React.SetStateAction<string>>;
  className?: string;
  isTypeExtended?: boolean;
  isDisabled?: boolean;
  required?: string
}

const CustomContactData = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  setCreatedByNodeId,
  className,
  isTypeExtended,
  isDisabled,
  required
}: Params) => {

  const [contactData, setContactData] = useState<Node[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);


  const getContact = async () => {

    await ContactService.findAll({ page: 1, limit: 1000 })
      .then((res) => {

        let temp = res.data.children.map((child: any) => ({
          email: child.email,
          key: child.key,
          id: child.id
        })
        );
        setContactData(temp);

        let hasContact = temp.some((item: any) => item.id === data);

        // If the selected person is not on the displayed page, add the selected person to the list
        if (hasContact === false && data !== undefined && data !== "") {
      
          ContactService.nodeInfoById(data).then(res2 => {

            let temp = {
              email: res2.data.properties.email,
              key: res2.data.properties.key,
              id: res2.data.id
            }
            setContactData((prev: any) => [...prev, temp])
          })
            .catch((err) => {
            })
        }
        
      });
  };

  useEffect(() => {
    getContact();
  }, []);


  const handleKeyDownContact = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault()
      let _searchKey = await e.target.value;
      ContactService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "email",
        searchColumn: "email",
        searchString: _searchKey,
        searchType: "CONTAINS"
      })
        .then((response) => {
          setContactData(response.data.children.map((child: any) => ({
            email: child.email,
            key: child.key,
            id: child.id
          })
          ));

          _searchKey = "";
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
  }

  const handleChangeContact = (e: any) => {
    if (e.target.value === "") {
      getContact();
    }
  }

  const filterTemplate = (event: any, options: any) => {

    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText style={{ width: "100%" }} onKeyDown={handleKeyDownContact} onChange={handleChangeContact} placeholder={t("Search")} />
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
            value={isTypeExtended ? +data : field.value}
            className={required}
            options={contactData}
            optionLabel="email"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              setCreatedByNodeId && setCreatedByNodeId(e.value);
              console.log(e.value);
              console.log("contactData", contactData)
            }}
            filter
            filterTemplate={filterTemplate}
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

export default CustomContactData;
