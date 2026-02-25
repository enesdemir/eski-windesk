import React, { useState, useEffect } from "react";
import { MultiSelect } from "primereact/multiselect";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "react-i18next";
import axios from "axios";

import ComponentService from "../../../../../services/components";
import useToast from "../../../../../hooks/useToast";

const ComponentList = ({
  selectedNode,
  setSelectedNode,
  placeholder,
  typeData,
}) => {
  const [componentData, setComponentData] = useState([]);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  let url = process.env.VITE_API_ASSET + "list-component/searchByColumn";

  const getComponent = async () => {
    let params = {
      searchColumn: "name",
      searchString: "",
      searchType: "CONTAINS",
      filterColumn: "type",
      filterColumnIds: typeData,
      paginationParams: {
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: ["name"],
      },
    };
    axios
      .post(url, params)
      .then((res) => {
        let temp = res.data.children.map((child) => ({
          name: child.name,
          key: child.key,
          id: child.id,
        }));
        let allIds = temp.map((item) => item.id);
        setComponentData(temp);

        if (selectedNode.length > 0) {
          let difference = selectedNode.filter((x) => !allIds.includes(x));
          if (difference.length > 0) {
            let tempSelectedNode = [];
            difference.forEach((id) => {
              ComponentService.nodeInfo(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    name: res2.data.properties.name,
                    key: res2.data.properties.key,
                    id: res2.data.identity.low,
                  });
                  let newData = [...temp, ...tempSelectedNode];
                  setComponentData(newData);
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
    if(typeData.length > 0){
      getComponent();
    }
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;

      let params = {
        searchColumn: "name",
        searchString: _searchKey,
        searchType: "CONTAINS",
        filterColumn: "type",
        filterColumnIds: typeData,
        paginationParams: {
          page: 1,
          limit: 100,
          orderBy: "ASC",
          orderByColumn: ["name"],
        },
      };

      axios
        .post(url, params)
        .then((res) => {
          let temp = res.data.children.map((child) => ({
            name: child.name,
            key: child.key,
            id: child.id,
          }));

          if (selectedNode.length > 0) {
            let tempSelectedNode = [];
            selectedNode.forEach((id) => {
              ComponentService.nodeInfo(id)
                .then((res2) => {
                  console.log(res2.data);
                  tempSelectedNode.push({
                    name: res2.data.properties.name,
                    key: res2.data.properties.key,
                    id: res2.data.identity.low,
                  });
                  let searchData = [...temp, ...tempSelectedNode];
                  setComponentData(searchData);
                })
                .catch((err) => {});
            });
          } else {
            setComponentData(temp);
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

  const handleChange = (e) => {
    if (e.target.value === "") {
      getComponent();
    }
  };

  const filterTemplate = (event, options) => {
    return (
      <span className="p-input-icon-left ml-4" style={{ width: "100%" }}>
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
    <div>
      {/* <Dropdown
        className="mt-1"
        options={componentData || []}
        optionLabel="name"
        optionValue="id"
        filter
        filterTemplate={filterTemplate}
        value={selectedNode}
        onChange={(e) => setSelectedNode(e.value)}
        placeholder={placeholder}
        style={{ width: "100%" }}
      /> */}
      <MultiSelect
        options={componentData || []}
        optionLabel="name"
        optionValue="id"
        filter
        filterTemplate={filterTemplate}
        value={selectedNode}
        onChange={(e) => {
          setSelectedNode(e.value);
          e.value === null && setSelectedNode([]);
        }}
        placeholder={placeholder}
        showClear={true}
        style={{ width: "100%" }}
      />
    </div>
  );
};

export default ComponentList;
