import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import ResourceService from "../../../../../services/resources";

const ResourceList = ({ selectedNode, setSelectedNode, placeholder }) => {
  const [resourceData, setResourceData] = useState([]);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getResource = async () => {
    await ResourceService.findResources({
      page: 1,
      limit: 5,
      orderBy: "ASC",
      orderByColumn: ["name"],
    }).then((res) => {
      let temp = res.data.children.map((child) => ({
        name: child.name,
        key: child.key,
        id: child.id,
      }));
      let allIds = temp.map((item) => item.id);
      setResourceData(temp);

      if (selectedNode.length > 0) {
        let difference = selectedNode.filter((x) => !allIds.includes(x));

        if (difference.length > 0) {
          let tempSelectedNode = [];
          difference.forEach((id) => {
            ResourceService.nodeInfoById(id)
              .then((res2) => {
                tempSelectedNode.push({
                  name: res2.data.properties.name,
                  key: res2.data.properties.key,
                  id: res2.data.identity.low,
                });
                let newData = [...temp, ...tempSelectedNode];
                setResourceData(newData);
              })
              .catch((err) => {});
          });
        }
      }
    });
  };

  useEffect(() => {
    getResource();
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      ResourceService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "name",
        searchColumn: "name",
        searchString: _searchKey,
        searchType: "CONTAINS",
      })
        .then((response) => {
          let temp = response.data.children.map((child) => ({
            name: child.name,
            key: child.key,
            id: child.id,
          }));

          if (selectedNode.length > 0) {
            let tempSelectedNode = [];
            selectedNode.forEach((id) => {
              ResourceService.nodeInfoById(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    name: res2.data.properties.name,
                    key: res2.data.properties.key,
                    id: res2.data.identity.low,
                  });
                  let searchData = [...temp, ...tempSelectedNode];
                  setResourceData(searchData);
                })
                .catch((err) => {});
            });
          } else {
            setResourceData(temp);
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
      getResource();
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
        options={contactData || []}
        optionLabel="email"
        optionValue="id"
        filter
        filterTemplate={filterTemplate}
        value={selectedNode}
        onChange={(e) => setSelectedNode(e.value)}
        placeholder={placeholder}
        style={{ width: "100%" }}
      /> */}
      <MultiSelect
        options={resourceData || []}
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

export default ResourceList;
