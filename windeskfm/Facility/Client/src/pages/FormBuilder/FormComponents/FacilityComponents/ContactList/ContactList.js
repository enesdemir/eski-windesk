import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import ContactService from "../../../../../services/contact";

const ContactList = ({ selectedNode, setSelectedNode, placeholder }) => {
  const [contactData, setContactData] = useState([]);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getContact = async () => {
    await ContactService.findAll({ page: 1, limit: 100 }).then((res) => {
      let temp = res.data.children.map((child) => ({
        email: child.email,
        key: child.key,
        id: child.id,
      }));
      let allIds = temp.map((item) => item.id);
      setContactData(temp);

      if (selectedNode.length > 0) {
        let difference = selectedNode.filter((x) => !allIds.includes(x));
        if (difference.length > 0) {
          let tempSelectedNode = [];
          difference.forEach((id) => {
            ContactService.nodeInfoById(id)
              .then((res2) => {
                tempSelectedNode.push({
                  email: res2.data.properties.email,
                  key: res2.data.properties.key,
                  id: res2.data.id,
                });
                let newData = [...temp, ...tempSelectedNode];
                setContactData(newData);
              })
              .catch((err) => {});
          });
        }
      }
    });
  };

  useEffect(() => {
    getContact();
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      ContactService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "email",
        searchColumn: "email",
        searchString: _searchKey,
        searchType: "CONTAINS",
      })
        .then((response) => {
          let temp = response.data.children.map((child) => ({
            email: child.email,
            key: child.key,
            id: child.id,
          }));

          if (selectedNode.length > 0) {
            let tempSelectedNode = [];
            selectedNode.forEach((id) => {
              ContactService.nodeInfoById(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    email: res2.data.properties.email,
                    key: res2.data.properties.key,
                    id: res2.data.id,
                  });
                  let searchData = [...temp, ...tempSelectedNode];
                  setContactData(searchData);
                })
                .catch((err) => {});
            });
          } else {
            setContactData(temp);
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
      getContact();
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
        options={contactData || []}
        optionLabel="email"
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

export default ContactList;
