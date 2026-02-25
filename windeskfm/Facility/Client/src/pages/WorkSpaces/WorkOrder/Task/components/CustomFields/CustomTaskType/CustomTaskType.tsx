import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../../../../../app/hook";
import useToast from "../../../../../../../hooks/useToast";
import { Node } from "../../../../../../../interfaces/node";
import TypesService from "../../../../../../../services/types";
import WorkSpaceService from "../../../../../../../services/workspace";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  isDisabled?: boolean;
  workSpaceId?: any;
  selectedId: string;
  selectedLabel: string[];
}

const CustomTaskType = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  workSpaceId,
  selectedId,
  selectedLabel,
}: Params) => {
  const [typeData, setTypeData] = useState<Node[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const getType = async () => {
    await TypesService.findAll({ page: 1, limit: 100, orderBy: "ASC" })
      .then((res) => {
        let temp = res.data.children.map((child: any) => ({
          name: child.name,
          key: child.key,
          id: child.id,
        }));
        let allIds = temp.map((item: any) => item.id);
        setTypeData(temp);

        if (selectedNode.length > 0) {
          let difference = selectedNode.filter((x) => !allIds.includes(x));
          if (difference.length > 0) {
            let tempSelectedNode: any = [];
            difference.forEach((id: any) => {
              TypesService.nodeInfoById(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    name: res2.data.properties.name,
                    key: res2.data.properties.key,
                    id: res2.data.identity.low,
                  });
                  let newData = [...temp, ...tempSelectedNode];
                  setTypeData(newData);
                })
                .catch((err) => {});
            });
          }
        }
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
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
      })
        .then((response) => {
          let tempSearchData = response.data.children.map((child: any) => ({
            name: child.name,
            key: child.key,
            id: child.id,
          }));

          let tempUniqueSearchData = tempSearchData.filter((item: any) => !selectedNode.includes(item.id));

          if (selectedNode.length > 0) {
            let tempSelectedNode: any = [];
            selectedNode.forEach((id: any) => {
              TypesService.nodeInfoById(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    name: res2.data.properties.name,
                    key: res2.data.properties.key,
                    id: res2.data.identity.low,
                  });
                  let searchData = [...tempUniqueSearchData, ...tempSelectedNode];
                  setTypeData(searchData);
                })
                .catch((err) => {});
            });
          } else {
            setTypeData(tempSearchData);
          }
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
      <span className="p-input-icon-left ml-2" style={{ width: "100%" }}>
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
        // defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={field.value}
            options={typeData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              setSelectedNode(e.value);
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear={true}
            scrollHeight="400px"
            onHide={() => getType()}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomTaskType;
