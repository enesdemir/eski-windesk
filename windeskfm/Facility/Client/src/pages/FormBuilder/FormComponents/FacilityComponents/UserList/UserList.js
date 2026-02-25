import React, { useState, useEffect } from "react";
import { MultiSelect } from "primereact/multiselect";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "react-i18next";

import UserService from "../../../../../services/users";
import useToast from "../../../../../hooks/useToast";

const UserList = ({ selectedNode, setSelectedNode, placeholder }) => {
  const [userData, setUserData] = useState([]);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getUser = async () => {
    await UserService.findAllUsers({ page: 1, limit: 100 }).then((res) => {
      let temp = res.data.users.map((child) => ({
        username: child.username,
        key: child.key,
        id: child.id,
      }));
      let allIds = temp.map((item) => item.id);
      setUserData(temp);

      if (selectedNode.length > 0) {
        let difference = selectedNode.filter((x) => !allIds.includes(x));
        if (difference.length > 0) {
          let tempSelectedNode = [];
          difference.forEach((id) => {
            UserService.userInfo(id)
              .then((res2) => {
                tempSelectedNode.push({
                  username: res2.data.properties.username,
                  key: res2.data.properties.key,
                  id: res2.data.id,
                });
                let newData = [...temp, ...tempSelectedNode];
                setUserData(newData);
              })
              .catch((err) => {});
          });
        }
      }
    });
  };

  useEffect(() => {
    getUser();
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      UserService.findSearchUsers({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "username",
        searchColumn: "username",
        searchString: _searchKey,
        searchType: "CONTAINS",
      })
        .then((response) => {
          let temp = response.data.users.map((child) => ({
            username: child.username,
            key: child.key,
            id: child.id,
          }));

          if (selectedNode.length > 0) {
            let tempSelectedNode = [];
            selectedNode.forEach((id) => {
              UserService.userInfo(id)
                .then((res2) => {
                  tempSelectedNode.push({
                    username: res2.data.properties.username,
                    key: res2.data.properties.key,
                    id: res2.data.id,
                  });
                  let searchData = [...temp, ...tempSelectedNode];
                  setUserData(searchData);
                })
                .catch((err) => {});
            });
          } else {
            setUserData(temp);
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
      getUser();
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
      <MultiSelect
        options={userData || []}
        optionLabel="username"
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

export default UserList;
